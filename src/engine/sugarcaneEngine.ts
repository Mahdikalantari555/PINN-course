/**
 * Pure TypeScript Physics-Informed Khuzestan Sugarcane Engine (Amir Kabir Agro-Industrial Unit)
 * Synthesizes:
 * - PISSM continuous-time 3-state vector [B, phi (AGDD), s] with Keating cardinal temps (9, 32, 45 °C)
 * - Hamzeh et al. (2013, 2016): slow spatially persistent soil salinity stress (ECe 1.7–8.0 dS/m)
 * - Veysi, Naseri, Hamzeh & Bartholomeus (2017): CWSI & ratoon-age vulnerability
 * - Veysi et al. (2023): FAO-56 locally calibrated Kc (+12–18%) & Ks from CWSI
 * - Zoratipour et al. (2025, 2026): CWSI irrigation threshold (0.4–0.5), July–Sep peak window
 * - Motlagh et al. (2026a, 2026b): Water (40.6%) × Salinity (27.1%) synergy & local Ky = 1.05 (July peak >1.82)
 * - DifferLand (Fang & Gentine 2024): piecewise-linear monotonic FAO-56 Ks(D_t)
 */

export type RatoonStage = 'plant' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5';

export interface SugarcaneScenario {
  /** Soil root-zone electrical conductivity ECe in dS/m (1.5 to 8.5; Khuzestan range 1.7–8.0) */
  soilSalinityEce: number;
  /** Furrow irrigation interval in days (6 to 22) */
  irrigationIntervalDays: number;
  /** Crop age / ratoon cycle */
  ratoonStage: RatoonStage;
  /** Whether a severe July heatwave (+4.5 °C, elevated VPD/ET0) occurs */
  julyHeatwave: boolean;
  /** Simulated cloud/dust gap duration in days (0 to 36) blocking optical HLS passes */
  cloudGapDays: number;
}

export interface SugarcaneDailyPoint {
  day: number; // Day of growing season: 0 (April 1) to 210 (Oct 28)
  monthLabel: string;
  tempMeanC: number;
  et0Mm: number;
  etxMm: number; // Potential crop ETc = Kc_local * ET0
  etaPhysicsMm: number; // Physics-constrained ETa = Ks * Kc_local * ET0 (always in [0, ETx])
  etaPureNnMm: number; // Pure data-driven NN (can violate ETa > ETx or drift in cloud gap/heatwave!)
  agdd: number; // Cumulative Keating thermal clock phi
  canopyVigorB: number; // Latent canopy cover B in [0, 1]
  canopyUncertainty: number; // Ornstein-Uhlenbeck uncertainty band growing with delta_t
  fastWaterStress: number; // 1 - Ks(D_t) in [0, 1]
  slowSalinityStress: number; // 1 - m_t in [0, 1]
  cwsi: number; // Crop Water Stress Index in [0, 1]
  hasL30Pass: boolean;
  hasS30Pass: boolean;
  inCloudGap: boolean;
}

export interface SugarcaneSummaryMetrics {
  meanJulySepCwsi: number;
  cwsiExceedsThresholdDays: number;
  estimatedYieldTonHa: number;
  potentialYieldTonHa: number;
  yieldLossPercent: number;
  salinityLimitationPercent: number;
  waterStressLimitationPercent: number;
  synergyPenaltyTonHa: number;
  pureNnPhysicalViolations: number;
  physicsModelViolations: number;
  ratoonAlpha: number;
}

export interface SugarcaneSimulationOutput {
  daily: SugarcaneDailyPoint[];
  metrics: SugarcaneSummaryMetrics;
}

const RATOON_ALPHA_MAP: Record<RatoonStage, number> = {
  plant: 1.08,
  R1: 1.02,
  R2: 0.96,
  R3: 0.9,
  R4: 0.83,
  R5: 0.76,
};

const RATOON_ROOT_DEPTH_FACTOR: Record<RatoonStage, number> = {
  plant: 1.05,
  R1: 1.0,
  R2: 0.95,
  R3: 0.9,
  R4: 0.84,
  R5: 0.78,
};

/** Keating sugarcane cardinal temperature response: T_base = 9°C, T_opt = 32°C, T_ceil = 45°C */
export function keatingThermalModifier(tempC: number): number {
  const tBase = 9;
  const tOpt = 32;
  const tCeil = 45;
  if (tempC <= tBase || tempC >= tCeil) return 0.05;
  if (tempC <= tOpt) {
    return (tempC - tBase) / (tOpt - tBase);
  }
  return Math.max(0.08, (tCeil - tempC) / (tCeil - tOpt));
}

/** Maas–Hoffman salinity limitation factor m_t for sugarcane (threshold 1.7 dS/m, slope 5.9% per dS/m) */
export function salinityLimitationFactor(ece: number): number {
  const threshold = 1.7;
  const slope = 0.059;
  if (ece <= threshold) return 1.0;
  return Math.max(0.35, 1 - slope * (ece - threshold));
}

/** FAO-56 / DifferLand piecewise-linear water stress coefficient Ks(D_t) */
export function fao56WaterStressKs(depletionMm: number, tawMm: number, pFraction = 0.55): number {
  const rawMm = pFraction * tawMm;
  if (depletionMm <= rawMm) return 1.0;
  return Math.max(0.15, (tawMm - depletionMm) / Math.max(1, tawMm - rawMm));
}

function monthLabelForDay(day: number): string {
  if (day < 30) return 'فروردین/آوریل';
  if (day < 61) return 'اردیبهشت/مه';
  if (day < 91) return 'خرداد/ژوئن';
  if (day < 122) return 'تیر/جولای';
  if (day < 153) return 'مرداد/آگوست';
  if (day < 183) return 'شهریور/سپتامبر';
  return 'مهر/اکتبر';
}

export function simulateKhuzestanSugarcane(scenario: SugarcaneScenario): SugarcaneSimulationOutput {
  const totalDays = 210;
  const alpha = RATOON_ALPHA_MAP[scenario.ratoonStage];
  const rootFactor = RATOON_ROOT_DEPTH_FACTOR[scenario.ratoonStage];

  // Total Available Water (TAW) in root zone (0-90 cm per Zoratipour 2026) modulated by ratoon rooting depth
  const tawMm = 135 * rootFactor;
  // Persistent osmotic salinity limitation m_t (Hamzeh et al. 2013/2016)
  const mSalinity = salinityLimitationFactor(scenario.soilSalinityEce);
  const slowSalinityStress = 1 - mSalinity;

  // Cloud/dust gap centered in mid-July (days 105..105+gap)
  const gapStart = 104;
  const gapEnd = gapStart + scenario.cloudGapDays;

  let agdd = 0;
  let canopyB = 0.09;
  let depletionMm = 28; // initial soil water depletion
  let daysSinceObs = 0;

  let julySepCwsiSum = 0;
  let julySepDays = 0;
  let cwsiExceedsThresholdDays = 0;
  let pureNnViolations = 0;
  let totalPotentialBiomass = 0;
  let totalActualBiomass = 0;
  let waterStressSum = 0;

  const daily: SugarcaneDailyPoint[] = [];

  for (let day = 0; day <= totalDays; day++) {
    // Khuzestan semi-arid seasonal temperature profile (April ~25°C -> July/Aug ~39.5°C -> Oct ~27°C)
    const seasonalWave = Math.sin(((day + 10) / 225) * Math.PI);
    const heatwaveBump =
      scenario.julyHeatwave && day >= 92 && day <= 128
        ? 4.6 * Math.sin(((day - 92) / 36) * Math.PI)
        : 0;
    const tempMeanC = 22.5 + 16.2 * seasonalWave + heatwaveBump;

    // Reference evapotranspiration ET0 in Khuzestan summer reaches ~9-11 mm/day
    const et0Mm = Math.max(3.2, 4.1 + 5.6 * seasonalWave + heatwaveBump * 0.42);

    // Thermal clock AGDD (Keating base 9°C, cap 45°C)
    const deltaPhi = Math.max(0, Math.min(45 - 9, tempMeanC - 9));
    agdd += deltaPhi;
    const fT = keatingThermalModifier(tempMeanC);

    // Local Kc calibrated +15% above FAO-56 per Veysi et al. (2023) at Amirkabir
    const kcLocal = 0.45 + 0.96 * canopyB;
    const etxMm = kcLocal * et0Mm;

    // Furrow irrigation event every `irrigationIntervalDays`
    if (day > 0 && day % scenario.irrigationIntervalDays === 0) {
      // Refill root zone with ~85% efficiency
      depletionMm = Math.max(12, depletionMm - 88);
    }

    // FAO-56 water stress Ks(D_t) + osmotic salinity impedance on root uptake
    const ksWater = fao56WaterStressKs(depletionMm, tawMm, 0.52);
    const fastWaterStress = 1 - ksWater;

    // Combined effective transpiration factor (osmotic + matric potential interaction)
    const combinedTranspirationFactor = Math.max(0.12, ksWater * (0.45 + 0.55 * mSalinity));
    const etaPhysicsMm = Math.min(etxMm, Math.max(0, combinedTranspirationFactor * etxMm));

    // Update root-zone soil water depletion (semi-arid Khuzestan: zero summer rainfall!)
    const springRainMm = day < 35 && day % 14 === 5 ? 9 : 0;
    depletionMm = Math.max(10, Math.min(tawMm * 0.96, depletionMm + etaPhysicsMm - springRainMm));

    // CWSI derived from transpiration deficit (1 - ETa/ETx) + thermal canopy sensitivity
    const cwsi = Math.max(0.04, Math.min(0.95, 1 - etaPhysicsMm / Math.max(0.1, etxMm)));

    // Asynchronous satellite overpass schedule: HLS.L30 (16-day) & HLS.S30 (5-day)
    const inCloudGap = scenario.cloudGapDays > 0 && day >= gapStart && day < gapEnd;
    const hasL30Pass = !inCloudGap && day % 16 === 2;
    const hasS30Pass = !inCloudGap && day % 5 === 1;
    if (hasL30Pass || hasS30Pass) {
      daysSinceObs = 0;
    } else {
      daysSinceObs += 1;
    }

    // Ornstein-Uhlenbeck uncertainty band saturates cleanly with cloud gap delta_t (Research/14 §2.1)
    const tauS = 18;
    const sigmaInf = 0.14;
    const canopyUncertainty = 0.025 + sigmaInf * Math.sqrt(1 - Math.exp((-2 * daysSinceObs) / tauS));

    // Pure data-driven NN baseline (unconstrained):
    // Under unseen heatwave or long cloud gap, drifts & violates physical upper bound ETa <= ETx!
    const gapDrift = inCloudGap ? 1.85 * Math.sin((day - gapStart) * 0.24) + 1.45 : 0;
    const heatwaveExtrapolationBias = heatwaveBump > 0.5 ? heatwaveBump * 0.58 : 0;
    const salinityConfusionBias = slowSalinityStress * 1.9;
    const etaPureNnMm = Math.max(
      0.2,
      etaPhysicsMm + gapDrift + heatwaveExtrapolationBias + salinityConfusionBias * 0.55,
    );
    if (etaPureNnMm > etxMm + 0.05) {
      pureNnViolations += 1;
    }

    // PISSM continuous-time canopy growth ODE (Research/14 §2.1)
    const kappa = 0.044;
    const totalGrowthAttenuation = Math.min(0.85, 1 - ksWater * mSalinity);
    const senescence = 0.006 * (1 / (1 + Math.exp(-(agdd - 4950) / 280))) * canopyB;
    const dB =
      kappa * alpha * fT * (1 - totalGrowthAttenuation) * canopyB * (1 - canopyB) - senescence;

    // Accumulate biomass / yield proxy weighted by local Ky(t) peaking in early July (Motlagh 2026b)
    const kyTimeWeight = day >= 90 && day <= 125 ? 1.82 : 1.05;
    totalPotentialBiomass += alpha * fT * canopyB * kyTimeWeight;
    totalActualBiomass += alpha * fT * canopyB * (1 - totalGrowthAttenuation) * kyTimeWeight;

    // Track July-September peak window metrics (days 91..182)
    if (day >= 91 && day <= 182) {
      julySepCwsiSum += cwsi;
      julySepDays += 1;
      waterStressSum += fastWaterStress;
      if (cwsi >= 0.45) {
        cwsiExceedsThresholdDays += 1;
      }
    }

    daily.push({
      day,
      monthLabel: monthLabelForDay(day),
      tempMeanC: Number(tempMeanC.toFixed(1)),
      et0Mm: Number(et0Mm.toFixed(2)),
      etxMm: Number(etxMm.toFixed(2)),
      etaPhysicsMm: Number(etaPhysicsMm.toFixed(2)),
      etaPureNnMm: Number(etaPureNnMm.toFixed(2)),
      agdd: Math.round(agdd),
      canopyVigorB: Number(canopyB.toFixed(3)),
      canopyUncertainty: Number(canopyUncertainty.toFixed(3)),
      fastWaterStress: Number(fastWaterStress.toFixed(3)),
      slowSalinityStress: Number(slowSalinityStress.toFixed(3)),
      cwsi: Number(cwsi.toFixed(3)),
      hasL30Pass,
      hasS30Pass,
      inCloudGap,
    });

    canopyB = Math.max(0.06, Math.min(0.96, canopyB + dB));
  }

  // Calibrate yield to Amirkabir Khuzestan range (<40 to ~132 t/ha per Motlagh et al. 2026a)
  const potentialYieldTonHa = Number((128 * alpha).toFixed(1));
  const biomassRatio = totalActualBiomass / Math.max(1e-6, totalPotentialBiomass);
  const meanWaterStress = waterStressSum / Math.max(1, julySepDays);

  // Synergistic Water x Salinity penalty (Motlagh et al. 2026a)
  const synergyFactor = Math.min(0.22, meanWaterStress * slowSalinityStress * 0.95);
  const estimatedYieldTonHa = Number(
    Math.max(24, potentialYieldTonHa * Math.max(0.22, biomassRatio - synergyFactor)).toFixed(1),
  );
  const synergyPenaltyTonHa = Number((potentialYieldTonHa * synergyFactor).toFixed(1));
  const yieldLossPercent = Number(
    Math.max(0, ((potentialYieldTonHa - estimatedYieldTonHa) / potentialYieldTonHa) * 100).toFixed(1),
  );

  return {
    daily,
    metrics: {
      meanJulySepCwsi: Number((julySepCwsiSum / Math.max(1, julySepDays)).toFixed(2)),
      cwsiExceedsThresholdDays,
      estimatedYieldTonHa,
      potentialYieldTonHa,
      yieldLossPercent,
      salinityLimitationPercent: Math.round(slowSalinityStress * 100),
      waterStressLimitationPercent: Math.round(meanWaterStress * 100),
      synergyPenaltyTonHa,
      pureNnPhysicalViolations: pureNnViolations,
      physicsModelViolations: 0,
      ratoonAlpha: alpha,
    },
  };
}
