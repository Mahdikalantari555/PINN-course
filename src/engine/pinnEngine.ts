/**
 * Pure TypeScript In-Browser PINN Computational Engine
 * Supports real 1-hidden-layer MLP with exact analytical 1st & 2nd derivatives (du/dt, d²u/dt²),
 * exact chain-rule parameter gradients, Adam optimizer, Forward & Inverse ODE solving.
 */

export type ActivationType = 'tanh' | 'sin' | 'relu';
export type ProblemType = 'oscillator' | 'logistic';

export interface PinnConfig {
  problem: ProblemType;
  activation: ActivationType;
  hiddenUnits: number;
  lambdaPde: number;
  lambdaIc: number;
  learningRate: number;
  dataPointsCount: number;
  noiseLevel: number;
  inverseMode: boolean;
  /** True damping mu (oscillator) or true growth rate kappa (logistic) */
  trueParam: number;
  /** True stiffness k (oscillator) or stress attenuation s (logistic) */
  fixedParam: number;
  seed: number;
}

export interface LossHistoryPoint {
  epoch: number;
  total: number;
  data: number;
  ic: number;
  pde: number;
  discoveredParam: number;
}

export interface DataPoint {
  t: number;
  u: number;
  uClean: number;
}

export interface PinnState {
  config: PinnConfig;
  epoch: number;
  w: Float64Array;
  b: Float64Array;
  v: Float64Array;
  c: number;
  /** Learned physical parameter (mu for oscillator, kappa for logistic) */
  learnedParam: number;
  /** Adam first & second moments */
  mw: Float64Array;
  vw: Float64Array;
  mb: Float64Array;
  vb: Float64Array;
  mv: Float64Array;
  vv: Float64Array;
  mc: number;
  vc: number;
  mp: number;
  vp: number;
  dataPoints: DataPoint[];
  collocationPoints: number[];
  history: LossHistoryPoint[];
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRandom(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** Exact analytical solution for supported 1D ODEs on t in [0, 1] */
export function exactSolution(
  t: number,
  problem: ProblemType,
  trueParam: number,
  fixedParam: number,
): number {
  if (problem === 'oscillator') {
    // u'' + mu*u' + k*u = 0, u(0) = 1, u'(0) = 0
    const mu = trueParam;
    const k = fixedParam;
    const alpha = mu / 2;
    const disc = k - alpha * alpha;
    if (disc > 1e-6) {
      const wd = Math.sqrt(disc);
      return Math.exp(-alpha * t) * (Math.cos(wd * t) + (alpha / wd) * Math.sin(wd * t));
    }
    return Math.exp(-alpha * t) * (1 + alpha * t);
  } else {
    // Logistic canopy growth: dB/dt = kappa * (1 - s) * B * (1 - B), B(0) = 0.08
    const b0 = 0.08;
    const effRate = trueParam * (1 - fixedParam);
    return 1 / (1 + ((1 - b0) / b0) * Math.exp(-effRate * t));
  }
}

export function exactInitialDerivative(
  problem: ProblemType,
  trueParam: number,
  fixedParam: number,
): number {
  if (problem === 'oscillator') {
    return 0;
  }
  const b0 = 0.08;
  return trueParam * (1 - fixedParam) * b0 * (1 - b0);
}

function evalActivation(
  z: number,
  type: ActivationType,
): [number, number, number, number] {
  if (type === 'tanh') {
    const s = Math.tanh(z);
    const sp = 1 - s * s;
    const spp = -2 * s * sp;
    const sppp = -2 * sp * (1 - 3 * s * s);
    return [s, sp, spp, sppp];
  }
  if (type === 'sin') {
    const s = Math.sin(z);
    const c = Math.cos(z);
    return [s, c, -s, -c];
  }
  // ReLU: second and third derivatives are identically ZERO everywhere!
  if (z > 0) {
    return [z, 1, 0, 0];
  }
  return [0, 0, 0, 0];
}

export function evaluateNetwork(
  state: PinnState,
  t: number,
): { u: number; du: number; d2u: number } {
  const { w, b, v, c, config } = state;
  const H = config.hiddenUnits;
  let u = c;
  let du = 0;
  let d2u = 0;
  for (let j = 0; j < H; j++) {
    const z = w[j] * t + b[j];
    const [s, sp, spp] = evalActivation(z, config.activation);
    u += v[j] * s;
    du += v[j] * w[j] * sp;
    d2u += v[j] * w[j] * w[j] * spp;
  }
  return { u, du, d2u };
}

export function createPinnState(config: PinnConfig): PinnState {
  const rng = mulberry32(config.seed);
  const H = config.hiddenUnits;
  const w = new Float64Array(H);
  const b = new Float64Array(H);
  const v = new Float64Array(H);

  // Domain-adapted initialization so oscillator/logistic converges cleanly in browser
  const scaleW = config.problem === 'oscillator' ? 4.5 : 3.0;
  const scaleV = 1 / Math.sqrt(H);
  for (let j = 0; j < H; j++) {
    w[j] = (rng() * 2 - 1) * scaleW;
    b[j] = (rng() * 2 - 1) * 1.5;
    v[j] = (rng() * 2 - 1) * scaleV;
  }

  // Observation points live strictly in the first 45% of time [0.02, 0.45] to test extrapolation!
  const dataPoints: DataPoint[] = [];
  const nData = Math.max(2, config.dataPointsCount);
  const maxObsT = config.inverseMode ? 0.85 : 0.45;
  for (let i = 0; i < nData; i++) {
    const t = 0.02 + (i / (nData - 1)) * (maxObsT - 0.02);
    const uClean = exactSolution(t, config.problem, config.trueParam, config.fixedParam);
    const noise = config.noiseLevel > 0 ? gaussianRandom(rng) * config.noiseLevel : 0;
    dataPoints.push({ t, u: uClean + noise, uClean });
  }

  // Collocation points span the entire domain [0, 1]
  const nColloc = 36;
  const collocationPoints: number[] = [];
  for (let i = 0; i < nColloc; i++) {
    collocationPoints.push(i / (nColloc - 1));
  }

  // Initial guess for inverse mode starts deliberately off from trueParam
  const initialLearnedParam = config.inverseMode
    ? config.problem === 'oscillator'
      ? Math.max(0.2, config.trueParam * 0.35)
      : Math.max(1.5, config.trueParam * 0.45)
    : config.trueParam;

  const state: PinnState = {
    config,
    epoch: 0,
    w,
    b,
    v,
    c: config.problem === 'oscillator' ? 0.2 : 0.5,
    learnedParam: initialLearnedParam,
    mw: new Float64Array(H),
    vw: new Float64Array(H),
    mb: new Float64Array(H),
    vb: new Float64Array(H),
    mv: new Float64Array(H),
    vv: new Float64Array(H),
    mc: 0,
    vc: 0,
    mp: 0,
    vp: 0,
    dataPoints,
    collocationPoints,
    history: [],
  };

  // Record epoch 0 metrics
  const initialLosses = computeLosses(state);
  state.history.push({
    epoch: 0,
    ...initialLosses,
    discoveredParam: state.learnedParam,
  });

  return state;
}

export function computeLosses(state: PinnState): {
  total: number;
  data: number;
  ic: number;
  pde: number;
} {
  const { config, dataPoints, collocationPoints, learnedParam } = state;

  // 1. Data loss
  let dataLoss = 0;
  for (let i = 0; i < dataPoints.length; i++) {
    const { u } = evaluateNetwork(state, dataPoints[i].t);
    const diff = u - dataPoints[i].u;
    dataLoss += diff * diff;
  }
  dataLoss /= dataPoints.length;

  // 2. Initial condition loss at t = 0
  const at0 = evaluateNetwork(state, 0);
  const target0 = exactSolution(0, config.problem, config.trueParam, config.fixedParam);
  const icValErr = at0.u - target0;
  let icLoss = icValErr * icValErr;
  if (config.problem === 'oscillator') {
    const icDerivErr = at0.du - exactInitialDerivative(config.problem, config.trueParam, config.fixedParam);
    icLoss += 0.25 * icDerivErr * icDerivErr;
  }

  // 3. PDE/ODE residual loss across collocation points
  let pdeLoss = 0;
  const param = config.inverseMode ? learnedParam : config.trueParam;
  const fixed = config.fixedParam;
  const scaleNorm = config.problem === 'oscillator' ? 1 / (fixed * fixed) : 1 / (param * param + 1);

  for (let i = 0; i < collocationPoints.length; i++) {
    const { u, du, d2u } = evaluateNetwork(state, collocationPoints[i]);
    let r = 0;
    if (config.problem === 'oscillator') {
      r = d2u + param * du + fixed * u;
    } else {
      const eff = param * (1 - fixed);
      r = du - eff * u * (1 - u);
    }
    pdeLoss += r * r * scaleNorm;
  }
  pdeLoss /= collocationPoints.length;

  const total = dataLoss + config.lambdaIc * icLoss + config.lambdaPde * pdeLoss;
  return { total, data: dataLoss, ic: icLoss, pde: pdeLoss };
}

/** Perform N exact Adam optimization steps on the PINN */
export function stepPinn(state: PinnState, steps = 1): PinnState {
  const { config, w, b, v, dataPoints, collocationPoints } = state;
  const H = config.hiddenUnits;
  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;
  const lr = config.learningRate;

  const gw = new Float64Array(H);
  const gb = new Float64Array(H);
  const gv = new Float64Array(H);

  for (let step = 0; step < steps; step++) {
    gw.fill(0);
    gb.fill(0);
    gv.fill(0);
    let gc = 0;
    let gp = 0;

    // --- 1. Data loss gradients ---
    const dataScale = 2 / dataPoints.length;
    for (let i = 0; i < dataPoints.length; i++) {
      const t = dataPoints[i].t;
      let u = state.c;
      for (let j = 0; j < H; j++) {
        const [s] = evalActivation(w[j] * t + b[j], config.activation);
        u += v[j] * s;
      }
      const coeff = dataScale * (u - dataPoints[i].u);
      gc += coeff;
      for (let j = 0; j < H; j++) {
        const [s, sp] = evalActivation(w[j] * t + b[j], config.activation);
        gv[j] += coeff * s;
        gw[j] += coeff * v[j] * sp * t;
        gb[j] += coeff * v[j] * sp;
      }
    }

    // --- 2. Initial condition loss gradients at t = 0 ---
    if (config.lambdaIc > 0) {
      const at0 = evaluateNetwork(state, 0);
      const target0 = exactSolution(0, config.problem, config.trueParam, config.fixedParam);
      const coeff0 = 2 * config.lambdaIc * (at0.u - target0);
      gc += coeff0;
      for (let j = 0; j < H; j++) {
        const [s, sp] = evalActivation(b[j], config.activation);
        gv[j] += coeff0 * s;
        gb[j] += coeff0 * v[j] * sp;
      }

      if (config.problem === 'oscillator') {
        const coeffD0 = 2 * config.lambdaIc * 0.25 * at0.du;
        for (let j = 0; j < H; j++) {
          const [, sp, spp] = evalActivation(b[j], config.activation);
          gv[j] += coeffD0 * w[j] * sp;
          gw[j] += coeffD0 * v[j] * sp;
          gb[j] += coeffD0 * v[j] * w[j] * spp;
        }
      }
    }

    // --- 3. PDE residual loss gradients (exact chain rule through 1st & 2nd derivatives!) ---
    if (config.lambdaPde > 0) {
      const param = config.inverseMode ? state.learnedParam : config.trueParam;
      const fixed = config.fixedParam;
      const scaleNorm = config.problem === 'oscillator' ? 1 / (fixed * fixed) : 1 / (param * param + 1);
      const pdeScale = (2 * config.lambdaPde * scaleNorm) / collocationPoints.length;

      for (let i = 0; i < collocationPoints.length; i++) {
        const t = collocationPoints[i];
        let u = state.c;
        let du = 0;
        let d2u = 0;

        for (let j = 0; j < H; j++) {
          const z = w[j] * t + b[j];
          const [s, sp, spp] = evalActivation(z, config.activation);
          u += v[j] * s;
          du += v[j] * w[j] * sp;
          d2u += v[j] * w[j] * w[j] * spp;
        }

        if (config.problem === 'oscillator') {
          const r = d2u + param * du + fixed * u;
          const coeff = pdeScale * r;
          gc += coeff * fixed;
          if (config.inverseMode) {
            gp += coeff * du;
          }
          for (let j = 0; j < H; j++) {
            const z = w[j] * t + b[j];
            const [s, sp, spp, sppp] = evalActivation(z, config.activation);
            const wj = w[j];
            const vj = v[j];
            const dr_dv = wj * wj * spp + param * wj * sp + fixed * s;
            const dr_db = vj * (wj * wj * sppp + param * wj * spp + fixed * sp);
            const dr_dw =
              vj * (2 * wj * spp + wj * wj * t * sppp) +
              param * vj * (sp + wj * t * spp) +
              fixed * vj * t * sp;

            gv[j] += coeff * dr_dv;
            gb[j] += coeff * dr_db;
            gw[j] += coeff * dr_dw;
          }
        } else {
          // Logistic ODE: r = du - eff * u * (1 - u), eff = param * (1 - fixed)
          const eff = param * (1 - fixed);
          const r = du - eff * u * (1 - u);
          const coeff = pdeScale * r;
          const dr_du = -eff * (1 - 2 * u);
          gc += coeff * dr_du;
          if (config.inverseMode) {
            gp += coeff * (-(1 - fixed) * u * (1 - u));
          }
          for (let j = 0; j < H; j++) {
            const z = w[j] * t + b[j];
            const [s, sp, spp] = evalActivation(z, config.activation);
            const wj = w[j];
            const vj = v[j];
            const dr_dv = wj * sp + dr_du * s;
            const dr_db = vj * wj * spp + dr_du * vj * sp;
            const dr_dw = vj * (sp + wj * t * spp) + dr_du * vj * t * sp;
            gv[j] += coeff * dr_dv;
            gb[j] += coeff * dr_db;
            gw[j] += coeff * dr_dw;
          }
        }
      }
    }

    // --- 4. Adam update ---
    state.epoch += 1;
    const tStep = state.epoch;
    const bc1 = 1 - Math.pow(beta1, tStep);
    const bc2 = 1 - Math.pow(beta2, tStep);

    for (let j = 0; j < H; j++) {
      // w
      state.mw[j] = beta1 * state.mw[j] + (1 - beta1) * gw[j];
      state.vw[j] = beta2 * state.vw[j] + (1 - beta2) * gw[j] * gw[j];
      w[j] -= (lr * (state.mw[j] / bc1)) / (Math.sqrt(state.vw[j] / bc2) + eps);
      // b
      state.mb[j] = beta1 * state.mb[j] + (1 - beta1) * gb[j];
      state.vb[j] = beta2 * state.vb[j] + (1 - beta2) * gb[j] * gb[j];
      b[j] -= (lr * (state.mb[j] / bc1)) / (Math.sqrt(state.vb[j] / bc2) + eps);
      // v
      state.mv[j] = beta1 * state.mv[j] + (1 - beta1) * gv[j];
      state.vv[j] = beta2 * state.vv[j] + (1 - beta2) * gv[j] * gv[j];
      v[j] -= (lr * (state.mv[j] / bc1)) / (Math.sqrt(state.vv[j] / bc2) + eps);
    }

    // c
    state.mc = beta1 * state.mc + (1 - beta1) * gc;
    state.vc = beta2 * state.vc + (1 - beta2) * gc * gc;
    state.c -= (lr * (state.mc / bc1)) / (Math.sqrt(state.vc / bc2) + eps);

    // Learned physical parameter in inverse mode
    if (config.inverseMode) {
      const lrParam = config.problem === 'oscillator' ? lr * 4.0 : lr * 6.0;
      state.mp = beta1 * state.mp + (1 - beta1) * gp;
      state.vp = beta2 * state.vp + (1 - beta2) * gp * gp;
      state.learnedParam -= (lrParam * (state.mp / bc1)) / (Math.sqrt(state.vp / bc2) + eps);
      // Keep physical parameter strictly positive
      state.learnedParam = Math.max(0.05, Math.min(18, state.learnedParam));
    }
  }

  const losses = computeLosses(state);
  state.history.push({
    epoch: state.epoch,
    ...losses,
    discoveredParam: state.learnedParam,
  });
  if (state.history.length > 260) {
    state.history = state.history.filter((_, idx) => idx % 2 === 0 || idx === state.history.length - 1);
  }

  return state;
}

export interface SampledCurvePoint {
  t: number;
  uExact: number;
  uPred: number;
  residual: number;
  d2u: number;
}

export function sampleCurve(state: PinnState, numPoints = 100): SampledCurvePoint[] {
  const pts: SampledCurvePoint[] = [];
  const { config, learnedParam } = state;
  const param = config.inverseMode ? learnedParam : config.trueParam;
  const fixed = config.fixedParam;

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const uExact = exactSolution(t, config.problem, config.trueParam, config.fixedParam);
    const { u, du, d2u } = evaluateNetwork(state, t);
    const residual =
      config.problem === 'oscillator'
        ? d2u + param * du + fixed * u
        : du - param * (1 - fixed) * u * (1 - u);
    pts.push({ t, uExact, uPred: u, residual, d2u });
  }
  return pts;
}

export function computeExtrapolationRMSE(state: PinnState): {
  inDomainRmse: number;
  extrapolationRmse: number;
  maxAbsD2u: number;
} {
  const curve = sampleCurve(state, 100);
  let sumIn = 0;
  let cntIn = 0;
  let sumEx = 0;
  let cntEx = 0;
  let maxAbsD2u = 0;
  const splitT = state.config.inverseMode ? 0.85 : 0.45;

  for (const pt of curve) {
    const err2 = (pt.uPred - pt.uExact) * (pt.uPred - pt.uExact);
    if (pt.t <= splitT) {
      sumIn += err2;
      cntIn += 1;
    } else {
      sumEx += err2;
      cntEx += 1;
    }
    maxAbsD2u = Math.max(maxAbsD2u, Math.abs(pt.d2u));
  }

  return {
    inDomainRmse: Math.sqrt(sumIn / Math.max(1, cntIn)),
    extrapolationRmse: Math.sqrt(sumEx / Math.max(1, cntEx)),
    maxAbsD2u,
  };
}
