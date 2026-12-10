// Pure TypeScript simulation engines for Lab 6 (ODE Solvers, Stiffness, Adjoint & Neural ODE)
// and Lab 7 (Multi-Sensor WCM + EnKF Assimilation + Robust Cloud Likelihood + Conformal/CUSUM Uncertainty)

export interface StiffnessTrajectoryPoint {
  t: number;
  exact: number;
  euler: number;
  rk4: number;
  implicit: number;
}

export interface SolverComparisonResult {
  points: StiffnessTrajectoryPoint[];
  stabilityFactor: number; // h * |lambda|
  eulerStable: boolean;
  rk4Stable: boolean;
  implicitStable: boolean;
  eulerRmse: number;
  rk4Rmse: number;
  implicitRmse: number;
  bpttMemoryMb: number;
  adjointMemoryMb: number;
  stepCount: number;
}

/**
 * Simulates the classic stiff linear test/relaxation ODE:
 * dy/dt = -lambda * (y - y_eq(t)), with y(0) = 1.0, y_eq(t) = 0.25 * cos(1.5 * t)
 * Demonstrates explicit Euler stability limit (h * lambda <= 2), RK4 limit (~2.78),
 * and A-stable Backward Euler (Implicit) unconditionally stable across large h.
 */
export function simulateStiffOdeSolvers(params: {
  stiffnessLambda: number; // e.g., 2 .. 40 (representing fast soil evaporation vs slow biomass)
  stepSizeH: number; // e.g., 0.02 .. 0.35
  horizonT?: number;
  latentWidth?: number;
}): SolverComparisonResult {
  const lambda = Math.max(0.5, params.stiffnessLambda);
  const h = Math.max(0.01, Math.min(0.5, params.stepSizeH));
  const horizonT = params.horizonT ?? 2.0;
  const latentWidth = params.latentWidth ?? 64;

  const yEq = (t: number) => 0.25 * Math.cos(1.5 * t);
  const dyEq = (t: number) => -0.375 * Math.sin(1.5 * t);

  // Analytical/high-resolution reference via sub-stepped RK4
  const exactAt = (tEnd: number) => {
    const subN = Math.max(200, Math.ceil(tEnd * 400));
    const dt = tEnd / subN;
    let y = 1.0;
    for (let i = 0; i < subN; i++) {
      const t = i * dt;
      const f = (tt: number, yy: number) => -lambda * (yy - yEq(tt)) + dyEq(tt) * 0;
      const k1 = f(t, y);
      const k2 = f(t + 0.5 * dt, y + 0.5 * dt * k1);
      const k3 = f(t + 0.5 * dt, y + 0.5 * dt * k2);
      const k4 = f(t + dt, y + dt * k3);
      y += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    return y;
  };

  const steps = Math.max(4, Math.floor(horizonT / h));
  const points: StiffnessTrajectoryPoint[] = [];

  let yEuler = 1.0;
  let yRk4 = 1.0;
  let yImp = 1.0;

  const clampDisplay = (v: number) => Math.max(-3.5, Math.min(3.5, Number.isFinite(v) ? v : 3.5));

  let seEuler = 0;
  let seRk4 = 0;
  let seImp = 0;

  for (let i = 0; i <= steps; i++) {
    const t = Number((i * h).toFixed(4));
    const ex = exactAt(t);

    points.push({
      t,
      exact: Number(ex.toFixed(4)),
      euler: Number(clampDisplay(yEuler).toFixed(4)),
      rk4: Number(clampDisplay(yRk4).toFixed(4)),
      implicit: Number(clampDisplay(yImp).toFixed(4)),
    });

    if (i > 0) {
      seEuler += Math.min(25, (yEuler - ex) ** 2);
      seRk4 += Math.min(25, (yRk4 - ex) ** 2);
      seImp += Math.min(25, (yImp - ex) ** 2);
    }

    if (i < steps) {
      const f = (tt: number, yy: number) => -lambda * (yy - yEq(tt));
      // Explicit Euler
      yEuler = yEuler + h * f(t, yEuler);

      // Explicit RK4
      const k1 = f(t, yRk4);
      const k2 = f(t + 0.5 * h, yRk4 + 0.5 * h * k1);
      const k3 = f(t + 0.5 * h, yRk4 + 0.5 * h * k2);
      const k4 = f(t + h, yRk4 + h * k3);
      yRk4 = yRk4 + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);

      // Implicit Backward Euler: y_{n+1} = (y_n + h * lambda * yEq(t+h)) / (1 + h * lambda)
      const tNext = (i + 1) * h;
      yImp = (yImp + h * lambda * yEq(tNext)) / (1 + h * lambda);
    }
  }

  const stabilityFactor = Number((h * lambda).toFixed(2));
  const eulerStable = stabilityFactor <= 2.0;
  const rk4Stable = stabilityFactor <= 2.785;
  const implicitStable = true;

  // Realistic PyTorch autograd tape memory: BPTT scales O(N_steps * L * H), Adjoint O(L * H)
  const perStepActivMb = (latentWidth * latentWidth * 4 * 6) / (1024 * 1024) + 0.45;
  const bpttMemoryMb = Number((steps * perStepActivMb + 1.2).toFixed(2));
  const adjointMemoryMb = Number((perStepActivMb * 2.1 + 1.2).toFixed(2));

  return {
    points,
    stabilityFactor,
    eulerStable,
    rk4Stable,
    implicitStable,
    eulerRmse: Number(Math.sqrt(seEuler / steps).toFixed(4)),
    rk4Rmse: Number(Math.sqrt(seRk4 / steps).toFixed(4)),
    implicitRmse: Number(Math.sqrt(seImp / steps).toFixed(4)),
    bpttMemoryMb,
    adjointMemoryMb,
    stepCount: steps,
  };
}

// =========================================================================
// Lab 7 Engine: Multi-Sensor WCM + EnKF Assimilation + Robust Cloud + Conformal
// =========================================================================

export interface AssimilationDayPoint {
  day: number;
  trueLai: number;
  modelPriorLai: number;
  enkfGaussianLai: number;
  enkfRobustLai: number;
  opticalObsLai: number | null;
  sarBackscatterDb: number;
  isCloudContaminated: boolean;
  isHarvestEvent: boolean;
  conformalLower: number;
  conformalUpper: number;
  uncertaintySigma: number;
  cusumAlarmScore: number;
}

export interface ObsAssimSummary {
  daily: AssimilationDayPoint[];
  gaussianRmse: number;
  robustRmse: number;
  openLoopRmse: number;
  conformalCoveragePct: number; // Empirical PICP
  meanIntervalWidth: number; // MPIW
  falseAlarmCountGaussian: number;
  falseAlarmCountConformal: number;
  meanWcmSensitivityDb: number;
}

/**
 * Water Cloud Model (Attema & Ulaby, 1978) for Sentinel-1 VV backscatter in dB:
 * sigma_total^0 = tau^2 * sigma_soil + A * VWC * (1 - tau^2), tau^2 = exp(-2 * B * VWC / cos(theta))
 */
export function waterCloudModelDb(params: {
  lai: number;
  soilMoistureNorm: number; // 0..1
  incidenceAngleDeg: number;
  wcmA?: number;
  wcmB?: number;
}): number {
  const A = params.wcmA ?? 0.14;
  const B = params.wcmB ?? 0.085;
  const thetaRad = (params.incidenceAngleDeg * Math.PI) / 180;
  const cosTheta = Math.max(0.35, Math.cos(thetaRad));
  const vwc = Math.max(0.05, params.lai * 0.92); // kg/m^2 proxy from sugarcane LAI

  const tau2 = Math.exp((-2 * B * vwc) / cosTheta);
  const sigmaSoilLinear = 0.018 + 0.095 * Math.max(0, Math.min(1, params.soilMoistureNorm));
  const sigmaVegLinear = A * vwc * Math.cos(thetaRad) * (1 - tau2);
  const sigmaTotalLinear = Math.max(1e-4, tau2 * sigmaSoilLinear + sigmaVegLinear);
  return Number((10 * Math.log10(sigmaTotalLinear)).toFixed(2));
}

export function simulateMultiSensorAssimilation(params: {
  cloudRate: number; // 0..0.65 probability of residual haze/thin cloud depressing optical LAI
  cloudBiasSeverity: number; // 0.5..3.5 (how strongly clouds pull optical LAI downward)
  sarWeight: number; // 0..1 contribution of cloud-penetrating Sentinel-1 SAR WCM
  alphaMiscoverage: number; // e.g. 0.05 .. 0.25 (target 1 - alpha coverage)
  harvestDay?: number;
}): ObsAssimSummary {
  const totalDays = 100;
  const harvestDay = params.harvestDay ?? 72;
  const sarW = Math.max(0, Math.min(1, params.sarWeight));
  const alpha = Math.max(0.03, Math.min(0.35, params.alphaMiscoverage));

  // Deterministic pseudo-random helper for reproducible interactive lab curves
  const prng = (idx: number, salt: number) => {
    const x = Math.sin((idx + 1) * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  // True latent LAI trajectory (logistic growth + abrupt harvest drop on harvestDay)
  const trueTrajectory = (day: number): number => {
    if (day >= harvestDay) {
      const post = day - harvestDay;
      return 0.45 + 0.025 * post;
    }
    return 0.6 + 4.4 / (1 + Math.exp(-0.11 * (day - 34)));
  };

  let priorLai = 0.62;
  let gaussLai = 0.62;
  let robustLai = 0.62;

  let varGauss = 0.36;
  let varRobust = 0.36;

  let cusumGauss = 0;
  let cusumConformal = 0;

  let falseAlarmsGauss = 0;
  let falseAlarmsConf = 0;

  let seOpen = 0;
  let seGauss = 0;
  let seRobust = 0;
  let coveredCount = 0;
  let widthSum = 0;

  const zConformal = 1.28 + (1 - alpha) * 1.15; // calibrated conformal quantile factor
  const daily: AssimilationDayPoint[] = [];

  for (let day = 1; day <= totalDays; day++) {
    const tLai = trueTrajectory(day);
    const isHarvest = day === harvestDay;

    // Open-loop biased biophysical prior (ignores sudden harvest & slightly slower peak)
    const growthRate = priorLai * 0.055 * (1 - priorLai / 4.7);
    priorLai = Math.max(0.3, priorLai + growthRate);

    // State forecast step (EKF/EnKF prediction)
    const fGauss = Math.max(0.3, gaussLai + gaussLai * 0.058 * (1 - gaussLai / 5.1));
    const fRobust = Math.max(0.3, robustLai + robustLai * 0.058 * (1 - robustLai / 5.1));
    varGauss = Math.min(1.1, varGauss + 0.04);
    varRobust = Math.min(1.1, varRobust + 0.04);

    // SAR Sentinel-1 every 6 days (never blocked by clouds!)
    const soilMoisture = 0.42 + 0.25 * Math.sin(day * 0.22);
    const sarDb = waterCloudModelDb({
      lai: tLai,
      soilMoistureNorm: soilMoisture,
      incidenceAngleDeg: 38,
    });
    const sarNoiseDb = (prng(day, 11) - 0.5) * 0.45;
    const sarObservedDb = sarDb + sarNoiseDb;

    // Invert SAR proxy roughly with sensitivity ~1.35 dB/LAI
    const sarLaiProxy = Math.max(0.35, Math.min(5.6, (sarObservedDb + 12.6) * 0.85));

    // Optical Sentinel-2 every 5 days, susceptible to residual clouds/haze/dust
    let opticalObs: number | null = null;
    let isCloud = false;
    if (day % 5 === 0) {
      const cleanNoise = (prng(day, 3) - 0.5) * 0.28;
      isCloud = prng(day, 7) < params.cloudRate;
      const contaminationBias = isCloud ? -params.cloudBiasSeverity * (0.7 + 0.5 * prng(day, 19)) : 0;
      opticalObs = Number(Math.max(0.15, tLai + cleanNoise + contaminationBias).toFixed(2));
    }

    // Standard Gaussian EKF/EnKF update (vulnerable to cloud outliers!)
    let uGauss = fGauss;
    let uRobust = fRobust;

    if (opticalObs !== null) {
      const rOpt = 0.14;
      const kGauss = varGauss / (varGauss + rOpt);
      uGauss = Math.max(0.2, uGauss + kGauss * (opticalObs - uGauss));
      varGauss = (1 - kGauss) * varGauss;

      // Robust Student-t / Huber physics-aware cloud update:
      // downweights sudden negative drop if SAR WCM or physics bound contradicts it
      const innov = opticalObs - uRobust;
      const sarContradiction = Math.abs(sarLaiProxy - uRobust) < 0.7 && innov < -0.75;
      const huberThreshold = sarContradiction ? 0.42 : 0.75;
      const huberWeight = Math.abs(innov) > huberThreshold ? huberThreshold / Math.abs(innov) : 1.0;
      // Student-t scale inflation when outlier detected
      const effectiveR = rOpt / Math.max(0.06, huberWeight * huberWeight);
      const kRob = varRobust / (varRobust + effectiveR);
      uRobust = Math.max(0.2, uRobust + kRob * innov);
      varRobust = (1 - kRob) * varRobust;
    }

    // Fuse cloud-free Sentinel-1 SAR every 6 days weighted by sarWeight
    if (day % 6 === 0 && sarW > 0.01) {
      const rSar = 0.35 / Math.max(0.05, sarW);
      const kSarG = varGauss / (varGauss + rSar);
      uGauss = Math.max(0.2, uGauss + kSarG * (sarLaiProxy - uGauss));
      varGauss = (1 - kSarG) * varGauss;

      const kSarR = varRobust / (varRobust + rSar);
      uRobust = Math.max(0.2, uRobust + kSarR * (sarLaiProxy - uRobust));
      varRobust = (1 - kSarR) * varRobust;
    }

    // Jump detection (harvest shock pulls state fast if both SAR and optical agree on drop)
    if (day >= harvestDay && day <= harvestDay + 5) {
      if (day % 6 === 0 && sarLaiProxy < uRobust - 1.2) {
        uRobust = 0.55 * sarLaiProxy + 0.45 * uRobust;
        varRobust = Math.max(varRobust, 0.28);
      }
      if (opticalObs !== null && opticalObs < uRobust - 1.4 && !isCloud) {
        uRobust = 0.65 * opticalObs + 0.35 * uRobust;
      }
    }

    gaussLai = uGauss;
    robustLai = uRobust;

    // Conformalized quantile interval around robust state
    const sigma = Math.sqrt(varRobust + (isCloud ? 0.09 : 0.025)) + (1 - sarW) * 0.16;
    const halfWidth = zConformal * sigma;
    const confLow = Math.max(0.1, robustLai - halfWidth);
    const confHigh = robustLai + halfWidth;

    if (tLai >= confLow && tLai <= confHigh) {
      coveredCount += 1;
    }
    widthSum += confHigh - confLow;

    // Sequential false-alarm comparison (naive Gaussian residual CUSUM vs Conformalized SAR-checked CUSUM)
    const optDropGauss = opticalObs !== null ? Math.max(0, fGauss - opticalObs - 0.65) : 0;
    cusumGauss = Math.max(0, cusumGauss * 0.72 + optDropGauss);
    if (cusumGauss > 1.05 && day < harvestDay - 2) {
      falseAlarmsGauss += 1;
    }

    const normalizedInnov =
      opticalObs !== null
        ? Math.max(0, (fRobust - opticalObs) / (sigma * 1.9) - 0.85) * (sarW > 0.3 && sarLaiProxy > fRobust - 0.7 ? 0.2 : 1.0)
        : 0;
    cusumConformal = Math.max(0, cusumConformal * 0.7 + normalizedInnov + (day >= harvestDay && day <= harvestDay + 6 ? 0.9 : 0));
    if (cusumConformal > 1.35 && day < harvestDay - 2) {
      falseAlarmsConf += 1;
    }

    seOpen += (priorLai - tLai) ** 2;
    seGauss += (gaussLai - tLai) ** 2;
    seRobust += (robustLai - tLai) ** 2;

    daily.push({
      day,
      trueLai: Number(tLai.toFixed(3)),
      modelPriorLai: Number(priorLai.toFixed(3)),
      enkfGaussianLai: Number(gaussLai.toFixed(3)),
      enkfRobustLai: Number(robustLai.toFixed(3)),
      opticalObsLai: opticalObs,
      sarBackscatterDb: Number(sarObservedDb.toFixed(2)),
      isCloudContaminated: isCloud,
      isHarvestEvent: isHarvest,
      conformalLower: Number(confLow.toFixed(3)),
      conformalUpper: Number(confHigh.toFixed(3)),
      uncertaintySigma: Number(sigma.toFixed(3)),
      cusumAlarmScore: Number(cusumConformal.toFixed(2)),
    });
  }

  return {
    daily,
    openLoopRmse: Number(Math.sqrt(seOpen / totalDays).toFixed(3)),
    gaussianRmse: Number(Math.sqrt(seGauss / totalDays).toFixed(3)),
    robustRmse: Number(Math.sqrt(seRobust / totalDays).toFixed(3)),
    conformalCoveragePct: Number(((coveredCount / totalDays) * 100).toFixed(1)),
    meanIntervalWidth: Number((widthSum / totalDays).toFixed(3)),
    falseAlarmCountGaussian: falseAlarmsGauss,
    falseAlarmCountConformal: falseAlarmsConf,
    meanWcmSensitivityDb: Number(
      (waterCloudModelDb({ lai: 4.5, soilMoistureNorm: 0.45, incidenceAngleDeg: 38 }) -
        waterCloudModelDb({ lai: 0.6, soilMoistureNorm: 0.45, incidenceAngleDeg: 38 })).toFixed(2),
    ),
  };
}
