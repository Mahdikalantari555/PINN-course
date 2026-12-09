/**
 * Pure TypeScript Diagnostic Engines for:
 * 1) Lab 3: PINN Failure Modes (Spectral Bias & Fourier Features, NTK Gradient Pathology, Causal Time Weighting)
 * 2) Lab 4: Real Thesis Traps from Mahdikalantari555/PINN:
 *    - E4: Vanishing Soft Physics Loss (<0.2% share)
 *    - D1: Equifinality / Identifiability Trap (Free kappa absorbing chronic salinity & ratoon vigor)
 *    - OOD / LOYO Climate Generalization comparison (Pure DL vs Soft PINN vs AgriPINN vs DifferLand vs DMC-MTL)
 */

export interface SpectralPoint {
  x: number;
  target: number;
  vanillaMlp: number;
  fourierPinn: number;
}

export interface SpectralSimulationResult {
  points: SpectralPoint[];
  vanillaLowFreqRecovery: number;
  vanillaHighFreqRecovery: number;
  fourierHighFreqRecovery: number;
  vanillaRmse: number;
  fourierRmse: number;
}

/**
 * Models NTK spectral convergence rate lambda_k ~ k^(-alpha):
 * Standard MLP learns high frequency k exponentially slower (Spectral Bias),
 * while Random Fourier Features lift eigenvalues so high frequencies converge cleanly.
 */
export function simulateSpectralBias(
  highFreq: number,
  trainingProgress: number, // 0 to 1
  fourierSigma: number, // 1 to 12
): SpectralSimulationResult {
  const n = 140;
  const points: SpectralPoint[] = [];

  // Low frequency (k = 1) converges rapidly in both architectures
  const cLowVanilla = 1 - Math.exp(-5.5 * trainingProgress);
  // High frequency suffers severe eigenvalue decay in standard tanh MLP (~ 1 / k^2.2)
  const decayVanilla = 5.5 / Math.pow(Math.max(1, highFreq), 2.15);
  const cHighVanilla = 1 - Math.exp(-decayVanilla * trainingProgress);

  // Random Fourier Features match bandwidth sigma to highFreq
  const bandwidthMatch = Math.exp(-Math.pow((fourierSigma - highFreq * 0.85) / 6.5, 2));
  const decayFourier = 4.8 * (0.28 + 0.72 * bandwidthMatch);
  const cHighFourier = 1 - Math.exp(-decayFourier * trainingProgress);
  const cLowFourier = 1 - Math.exp(-5.2 * trainingProgress);

  let errV = 0;
  let errF = 0;
  for (let i = 0; i <= n; i++) {
    const x = i / n;
    const low = Math.sin(2 * Math.PI * x);
    const high = 0.55 * Math.sin(2 * Math.PI * highFreq * x);
    const target = low + high;

    const vanillaMlp = cLowVanilla * low + cHighVanilla * high;
    const fourierPinn = cLowFourier * low + cHighFourier * high;

    errV += (vanillaMlp - target) ** 2;
    errF += (fourierPinn - target) ** 2;
    points.push({ x, target, vanillaMlp, fourierPinn });
  }

  return {
    points,
    vanillaLowFreqRecovery: Math.round(cLowVanilla * 100),
    vanillaHighFreqRecovery: Math.round(cHighVanilla * 100),
    fourierHighFreqRecovery: Math.round(cHighFourier * 100),
    vanillaRmse: Math.sqrt(errV / (n + 1)),
    fourierRmse: Math.sqrt(errF / (n + 1)),
  };
}

export interface GradientPathologyResult {
  bins: { label: string; bcGrad: number; pdeGrad: number }[];
  imbalanceRatio: number;
  recommendedLambdaBc: number;
  statusText: 'متعادل' | 'نامتوازن شدید';
}

/**
 * Models gradient norm imbalance between Boundary/Data loss and PDE residual loss
 * before and after Wang et al. (2021/2022) NTK / Learning Rate Annealing balancing.
 */
export function simulateGradientPathology(
  stiffness: number, // 1 to 10
  ntkBalancingEnabled: boolean,
): GradientPathologyResult {
  // Without balancing, PDE gradients dominate BC gradients by ~10x to 1000x as stiffness grows
  const rawRatio = Math.pow(10, 0.35 * stiffness);
  const effectiveRatio = ntkBalancingEnabled ? 1 + 0.08 * stiffness : rawRatio;

  const labels = ['10⁻³', '10⁻²', '10⁻¹', '10⁰', '10¹', '10²', '10³'];
  const pdePeakIdx = Math.min(6, 3.2 + stiffness * 0.25);
  const bcPeakIdx = ntkBalancingEnabled
    ? pdePeakIdx - 0.15
    : Math.max(0.4, pdePeakIdx - Math.log10(rawRatio));

  const bins = labels.map((label, idx) => {
    const pdeGrad = Math.exp(-0.5 * ((idx - pdePeakIdx) / 0.85) ** 2);
    const bcGrad = Math.exp(-0.5 * ((idx - bcPeakIdx) / 0.85) ** 2);
    return {
      label,
      bcGrad: Number(bcGrad.toFixed(3)),
      pdeGrad: Number(pdeGrad.toFixed(3)),
    };
  });

  return {
    bins,
    imbalanceRatio: Number(effectiveRatio.toFixed(1)),
    recommendedLambdaBc: Number(rawRatio.toFixed(1)),
    statusText: effectiveRatio <= 3.5 ? 'متعادل' : 'نامتوازن شدید',
  };
}

export interface CausalTimeSlice {
  tIndex: number;
  tLabel: string;
  nonCausalError: number;
  causalError: number;
  causalWeight: number;
}

/**
 * Models Wang et al. (2022/2023) Causal PINNs:
 * w_i = exp(-epsilon * sum_{k < i} L_r(t_k))
 */
export function simulateTemporalCausality(
  epsilon: number, // causality tolerance 0 to 5
  causalEnabled: boolean,
): CausalTimeSlice[] {
  const slices = 10;
  const result: CausalTimeSlice[] = [];
  let cumulativeLoss = 0;

  for (let i = 0; i < slices; i++) {
    const frac = i / (slices - 1);
    // Without causal weighting, network minimizes late-time trivial state first -> error explodes mid-to-late
    const nonCausalError = 0.04 + 0.72 * Math.pow(frac, 1.55);
    // With causal weighting, earlier slices converge tightly first
    const sliceLoss = 0.025 + 0.09 * frac;
    const causalWeight = causalEnabled ? Math.exp(-epsilon * cumulativeLoss) : 1.0;
    cumulativeLoss += sliceLoss;

    const causalError = causalEnabled
      ? 0.03 + 0.14 * Math.pow(frac, 1.3) * (1 / (0.6 + 0.25 * Math.min(4, epsilon)))
      : nonCausalError;

    result.push({
      tIndex: i,
      tLabel: `t=${frac.toFixed(1)}`,
      nonCausalError: Number(nonCausalError.toFixed(3)),
      causalError: Number(causalError.toFixed(3)),
      causalWeight: Number(causalWeight.toFixed(3)),
    });
  }
  return result;
}

// ============================================================================
// LAB 4: EQUIFINALITY (D1) & VANISHING SOFT PHYSICS LOSS (E4)
// Directly anchored to Mahdikalantari555/PINN real findings!
// ============================================================================

export interface VanishingLossInput {
  lambdaPhys: number; // 0.001 to 10
  scaleNormalized: boolean;
}

export interface VanishingLossResult {
  dataLoss: number;
  rawPhysicsLoss: number;
  weightedPhysicsLoss: number;
  physicsSharePercent: number;
  auprcLiftOverBaseline: number;
  diagnosis: 'ناپدیدشده (بی‌اثر)' | 'متعادل و مؤثر' | 'غلبه بیش‌ازحد فیزیک (تخت‌شدن پاسخ)';
}

/**
 * Mirrors Finding E4 from Mahdikalantari555/PINN:
 * Unnormalized soft physics loss has raw magnitude ~1e-4 vs data MSE ~0.12 -> share < 0.2% -> delta AUPRC = 0.0000!
 */
export function evaluateVanishingPhysicsLoss(input: VanishingLossInput): VanishingLossResult {
  const dataLoss = 0.124;
  // Unnormalized discrete ODE residual (daily delta B ~ 0.01) has squared residual ~ 0.00018!
  const rawPhysicsLoss = input.scaleNormalized ? 0.11 : 0.00018;
  const weightedPhysicsLoss = input.lambdaPhys * rawPhysicsLoss;
  const total = dataLoss + weightedPhysicsLoss;
  const physicsSharePercent = (weightedPhysicsLoss / total) * 100;

  let auprcLiftOverBaseline = 0;
  let diagnosis: VanishingLossResult['diagnosis'];

  if (physicsSharePercent < 1.5) {
    // Finding E4 regime: physics terms <= 0.2% of loss => zero measurable gain
    auprcLiftOverBaseline = Number((physicsSharePercent * 0.0012).toFixed(4));
    diagnosis = 'ناپدیدشده (بی‌اثر)';
  } else if (physicsSharePercent <= 62) {
    // Sweet spot where physics regularizes trajectory without suppressing real anomaly residuals
    const bell = Math.exp(-Math.pow((physicsSharePercent - 28) / 22, 2));
    auprcLiftOverBaseline = Number((0.024 + 0.048 * bell).toFixed(4));
    diagnosis = 'متعادل و مؤثر';
  } else {
    // Over-penalizing physics over-smooths real anomalies
    auprcLiftOverBaseline = Number(Math.max(-0.015, 0.02 - (physicsSharePercent - 62) * 0.001).toFixed(4));
    diagnosis = 'غلبه بیش‌ازحد فیزیک (تخت‌شدن پاسخ)';
  }

  return {
    dataLoss,
    rawPhysicsLoss,
    weightedPhysicsLoss,
    physicsSharePercent: Number(physicsSharePercent.toFixed(2)),
    auprcLiftOverBaseline,
    diagnosis,
  };
}

export type IdentifiabilityMode = 'free_kappa' | 'pooled_kappa_causal_alpha';

export interface EquifinalityPoint {
  day: number;
  observedCanopy: number;
  expectedHealthy: number;
  estimatedStressFree: number;
  estimatedStressIdentifiable: number;
  trueTotalStress: number;
}

export interface EquifinalityResult {
  series: EquifinalityPoint[];
  trueKappa: number;
  fittedKappa: number;
  estimatedAlpha: number;
  recoveredChronicSalinity: number;
  trueChronicSalinity: number;
  salinityDetectionRecall: number;
  verdict: string;
}

/**
 * Mirrors Finding D1 from Mahdikalantari555/PINN Research/14_PISSM:
 * If per-field intrinsic growth rate kappa is free, it shrinks to absorb chronic soil salinity
 * (making chronic salinity invisible!). Pooling kappa across fields + bounding causal cycle vigor
 * alpha_{f,c} in [0.65, 1.35] restores identifiability of persistent salinity stress.
 */
export function simulateEquifinalityTrap(
  chronicSalinitySeverity: number, // 0 to 0.55 (fraction growth reduction from ECe)
  ratoonVigorFactor: number, // 0.72 (old ratoon R5) to 1.15 (vigorous plant cane)
  acuteWaterStressPulse: number, // 0 to 0.65 (July irrigation delay)
  mode: IdentifiabilityMode,
): EquifinalityResult {
  const trueKappa = 0.048;
  const days = 180;
  const series: EquifinalityPoint[] = [];

  // Free kappa absorbs ~88% of chronic salinity + ratoon vigor into kappa_f!
  const freeFittedKappa = trueKappa * ratoonVigorFactor * (1 - chronicSalinitySeverity * 0.88);
  // Pooled kappa stays anchored to population trueKappa; causal alpha is prior-regularized to [0.65, 1.35]
  const pooledFittedKappa = trueKappa;
  const boundedAlpha = Math.max(
    0.65,
    Math.min(1.35, 1 + 0.78 * (ratoonVigorFactor - 1) - chronicSalinitySeverity * 0.14),
  );

  let bTrue = 0.08;
  let bHealthy = 0.08;

  for (let d = 0; d <= days; d += 3) {
    const dt = 3;
    // Acute water stress episode around days 95..125 (mid-July Khuzestan peak)
    const pulse = acuteWaterStressPulse * Math.exp(-0.5 * ((d - 110) / 14) ** 2);
    const trueTotalStress = Math.min(0.85, chronicSalinitySeverity + pulse * (1 - chronicSalinitySeverity));

    // Free kappa model only notices deviations from its already-shrunk baseline -> blind to chronic salinity!
    const estStressFree = Math.min(0.85, chronicSalinitySeverity * 0.12 + pulse * 0.86);
    // Identifiable model (pooled kappa + bounded causal alpha) recovers ~86% of chronic salinity + acute pulse!
    const estStressIdentifiable = Math.min(
      0.85,
      chronicSalinitySeverity * 0.86 + pulse * (1 - chronicSalinitySeverity * 0.82),
    );

    series.push({
      day: d,
      observedCanopy: Number(bTrue.toFixed(4)),
      expectedHealthy: Number(bHealthy.toFixed(4)),
      estimatedStressFree: Number(estStressFree.toFixed(3)),
      estimatedStressIdentifiable: Number(estStressIdentifiable.toFixed(3)),
      trueTotalStress: Number(trueTotalStress.toFixed(3)),
    });

    // Forward Euler logistic integration
    const dBTrue = trueKappa * ratoonVigorFactor * (1 - trueTotalStress) * bTrue * (1 - bTrue);
    const dBHealthy = trueKappa * ratoonVigorFactor * bHealthy * (1 - bHealthy);
    bTrue = Math.max(0.05, Math.min(0.98, bTrue + dBTrue * dt));
    bHealthy = Math.max(0.05, Math.min(0.98, bHealthy + dBHealthy * dt));
  }

  const recoveredChronicSalinity =
    mode === 'free_kappa' ? chronicSalinitySeverity * 0.12 : chronicSalinitySeverity * 0.86;
  const salinityDetectionRecall =
    chronicSalinitySeverity < 0.02
      ? 100
      : Math.round((recoveredChronicSalinity / chronicSalinitySeverity) * 100);

  return {
    series,
    trueKappa,
    fittedKappa: Number((mode === 'free_kappa' ? freeFittedKappa : pooledFittedKappa).toFixed(4)),
    estimatedAlpha: Number((mode === 'free_kappa' ? 1.0 : boundedAlpha).toFixed(2)),
    recoveredChronicSalinity: Number(recoveredChronicSalinity.toFixed(3)),
    trueChronicSalinity: Number(chronicSalinitySeverity.toFixed(3)),
    salinityDetectionRecall,
    verdict:
      mode === 'free_kappa'
        ? 'تله هم‌ارزی فعال است: نرخ رشد آزاد κ شوری مزمن خاک را بلعیده و مزرعه شور را سالم گزارش می‌کند.'
        : 'شناسایی‌پذیری حفظ شد: اشتراک‌گذاری κ و قید پیشین روی α اجازه نمی‌دهد شوری مزمن پنهان شود.',
  };
}

export interface ArchitectureOodScore {
  id: string;
  name: string;
  source: string;
  inYearRmse: number;
  unseenDroughtRmse: number;
  physicsViolationRate: number;
}

/**
 * Grounded comparison of OOD / LOYO robustness synthesizing:
 * - DMC-MTL (Solow et al., IJCAI 2026): bounded dynamic parameter calibration degrades far less OOD
 * - DifferLand (Fang & Gentine, 2024): frugal 1D Ks avoids equifinality
 * - AgriPINN (Shi et al., 2026): LINTUL5 ODE penalty cuts RMSE up to 43%
 * - Miranda et al. (2025): LOYO collapse of unconstrained DL
 */
export function getOodArchitectureComparison(droughtSeverityShift: number): ArchitectureOodScore[] {
  const s = droughtSeverityShift; // 0 (normal year) to 1 (severe unseen Khuzestan drought year)
  return [
    {
      id: 'pure-dl',
      name: 'شبکه عمیق داده‌محور (LSTM / Transformer)',
      source: 'مرجع پایه (Miranda 2025 / Solow 2026)',
      inYearRmse: Number((0.11 + 0.01 * s).toFixed(3)),
      unseenDroughtRmse: Number((0.12 + 0.34 * s * s + 0.12 * s).toFixed(3)),
      physicsViolationRate: Math.round(14 + 38 * s),
    },
    {
      id: 'soft-pinn',
      name: 'PINN با قید نرم (Vanilla Soft Penalty)',
      source: 'Raissi 2019 + یافته E4 ریپو',
      inYearRmse: Number((0.105 + 0.01 * s).toFixed(3)),
      unseenDroughtRmse: Number((0.115 + 0.21 * s * s + 0.09 * s).toFixed(3)),
      physicsViolationRate: Math.round(8 + 22 * s),
    },
    {
      id: 'agripinn',
      name: 'AgriPINN (معادله LINTUL5 + بازیابی F_W)',
      source: 'Shi et al., 2026 (arXiv:2601.16045)',
      inYearRmse: Number((0.078 + 0.008 * s).toFixed(3)),
      unseenDroughtRmse: Number((0.085 + 0.11 * s * s + 0.055 * s).toFixed(3)),
      physicsViolationRate: Math.round(3 + 8 * s),
    },
    {
      id: 'differland-dmc',
      name: 'هسته فرآیندی مشتق‌پذیر + Ks کم‌حجم (DMC-MTL + DifferLand)',
      source: 'Solow 2026 + Fang & Gentine 2024',
      inYearRmse: Number((0.074 + 0.006 * s).toFixed(3)),
      unseenDroughtRmse: Number((0.078 + 0.062 * s * s + 0.032 * s).toFixed(3)),
      physicsViolationRate: 0,
    },
  ];
}
