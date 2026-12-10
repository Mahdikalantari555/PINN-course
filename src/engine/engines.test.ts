import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPinnState,
  stepPinn,
  computeExtrapolationRMSE,
  exactSolution,
} from './pinnEngine';
import {
  simulateSpectralBias,
  simulateGradientPathology,
  simulateTemporalCausality,
  evaluateVanishingPhysicsLoss,
  simulateEquifinalityTrap,
  getOodArchitectureComparison,
} from './diagnosticsEngine';
import {
  simulateKhuzestanSugarcane,
  keatingThermalModifier,
  salinityLimitationFactor,
  fao56WaterStressKs,
} from './sugarcaneEngine';

test('PINN engine: tanh reduces loss and outperforms ReLU on 2nd-order ODE (ReLU has zero d²u/dt²)', () => {
  const baseConfig = {
    problem: 'oscillator' as const,
    hiddenUnits: 18,
    lambdaPde: 1.2,
    lambdaIc: 2.0,
    learningRate: 0.03,
    dataPointsCount: 8,
    noiseLevel: 0,
    inverseMode: false,
    trueParam: 1.4,
    fixedParam: 16,
    seed: 42,
  };

  const tanhState = createPinnState({ ...baseConfig, activation: 'tanh' });
  const initialLoss = tanhState.history[0].total;
  stepPinn(tanhState, 180);
  const finalLoss = tanhState.history[tanhState.history.length - 1].total;
  assert.ok(finalLoss < initialLoss * 0.25, `Expected tanh loss to drop sharply: ${initialLoss} -> ${finalLoss}`);

  const reluState = createPinnState({ ...baseConfig, activation: 'relu' });
  stepPinn(reluState, 60);
  const reluMetrics = computeExtrapolationRMSE(reluState);
  assert.equal(reluMetrics.maxAbsD2u, 0, 'ReLU activation must have identically zero 2nd derivative');
});

test('PINN engine: inverse mode moves learned damping parameter toward true parameter', () => {
  const state = createPinnState({
    problem: 'oscillator',
    activation: 'tanh',
    hiddenUnits: 18,
    lambdaPde: 1.5,
    lambdaIc: 1.5,
    learningRate: 0.025,
    dataPointsCount: 14,
    noiseLevel: 0.01,
    inverseMode: true,
    trueParam: 2.0,
    fixedParam: 16,
    seed: 123,
  });

  const initialErr = Math.abs(state.learnedParam - 2.0);
  stepPinn(state, 220);
  const finalErr = Math.abs(state.learnedParam - 2.0);
  assert.ok(finalErr < initialErr, `Expected inverse param error to decrease: ${initialErr} -> ${finalErr}`);
  assert.ok(Math.abs(exactSolution(0, 'oscillator', 2.0, 16) - 1) < 1e-9);
});

test('Diagnostics engine: spectral bias, NTK, causality, vanishing loss E4, and equifinality D1', () => {
  const spec = simulateSpectralBias(6, 0.7, 5);
  assert.ok(spec.fourierHighFreqRecovery > spec.vanillaHighFreqRecovery);

  const gradRaw = simulateGradientPathology(7, false);
  const gradBalanced = simulateGradientPathology(7, true);
  assert.ok(gradBalanced.imbalanceRatio < gradRaw.imbalanceRatio);

  const causal = simulateTemporalCausality(2.5, true);
  assert.ok(causal[causal.length - 1].causalError < causal[causal.length - 1].nonCausalError);

  const e4 = evaluateVanishingPhysicsLoss({ lambdaPhys: 1.0, scaleNormalized: false });
  assert.ok(e4.physicsSharePercent < 0.3, `Expected unnormalized physics share < 0.3%, got ${e4.physicsSharePercent}`);
  assert.equal(e4.diagnosis, 'ناپدیدشده (بی‌اثر)');

  const freeTrap = simulateEquifinalityTrap(0.35, 0.85, 0.25, 'free_kappa');
  const pooledFix = simulateEquifinalityTrap(0.35, 0.85, 0.25, 'pooled_kappa_causal_alpha');
  assert.ok(pooledFix.salinityDetectionRecall > freeTrap.salinityDetectionRecall * 4);

  const ood = getOodArchitectureComparison(0.9);
  const pureDl = ood.find((x) => x.id === 'pure-dl')!;
  const dmc = ood.find((x) => x.id === 'differland-dmc')!;
  assert.ok(dmc.unseenDroughtRmse < pureDl.unseenDroughtRmse);
  assert.equal(dmc.physicsViolationRate, 0);
});

test('Khuzestan sugarcane engine: physical bounds 0 <= ETa <= ETx, salinity & ratoon physics', () => {
  assert.equal(keatingThermalModifier(32), 1);
  assert.equal(salinityLimitationFactor(1.5), 1);
  assert.ok(salinityLimitationFactor(6.5) < 0.8);
  assert.equal(fao56WaterStressKs(30, 120, 0.55), 1);
  assert.ok(fao56WaterStressKs(100, 120, 0.55) < 0.5);

  const healthy = simulateKhuzestanSugarcane({
    soilSalinityEce: 1.6,
    irrigationIntervalDays: 8,
    ratoonStage: 'plant',
    julyHeatwave: false,
    cloudGapDays: 0,
  });

  const stressed = simulateKhuzestanSugarcane({
    soilSalinityEce: 7.0,
    irrigationIntervalDays: 18,
    ratoonStage: 'R4',
    julyHeatwave: true,
    cloudGapDays: 24,
  });

  // Physics model must NEVER violate 0 <= ETa <= ETx
  for (const d of stressed.daily) {
    assert.ok(d.etaPhysicsMm >= 0 && d.etaPhysicsMm <= d.etxMm + 1e-6);
  }
  assert.equal(stressed.metrics.physicsModelViolations, 0);
  assert.ok(stressed.metrics.pureNnPhysicalViolations > 0, 'Unconstrained pure NN should exhibit physical violations under heatwave+cloud gap');
  assert.ok(stressed.metrics.estimatedYieldTonHa < healthy.metrics.estimatedYieldTonHa);
  assert.ok(stressed.metrics.meanJulySepCwsi > healthy.metrics.meanJulySepCwsi);
});

import {
  simulateStiffOdeSolvers,
  waterCloudModelDb,
  simulateMultiSensorAssimilation,
} from './advancedSitsEngine';

test('Stiff ODE engine: explicit Euler destabilizes above h*lambda > 2 while Implicit remains stable and Adjoint stays O(1) memory', () => {
  const stiff = simulateStiffOdeSolvers({
    stiffnessLambda: 22,
    stepSizeH: 0.14, // h * lambda = 3.08 > 2.0 (Euler unstable) and > 2.78 (RK4 unstable)
    horizonT: 2.0,
    latentWidth: 96,
  });

  assert.equal(stiff.eulerStable, false);
  assert.equal(stiff.rk4Stable, false);
  assert.equal(stiff.implicitStable, true);
  assert.ok(stiff.implicitRmse < stiff.eulerRmse);
  assert.ok(stiff.adjointMemoryMb < stiff.bpttMemoryMb);
});

test('Multi-sensor assimilation engine: WCM rises with LAI, robust cloud likelihood beats Gaussian EnKF, and Conformal cuts false alarms', () => {
  const sigmaLowLai = waterCloudModelDb({ lai: 0.6, soilMoistureNorm: 0.4, incidenceAngleDeg: 38 });
  const sigmaHighLai = waterCloudModelDb({ lai: 4.5, soilMoistureNorm: 0.4, incidenceAngleDeg: 38 });
  assert.ok(sigmaHighLai > sigmaLowLai, 'WCM backscatter must increase with higher vegetation water content / LAI');

  const sim = simulateMultiSensorAssimilation({
    cloudRate: 0.45,
    cloudBiasSeverity: 2.4,
    sarWeight: 0.85,
    alphaMiscoverage: 0.1,
    harvestDay: 72,
  });

  assert.ok(sim.robustRmse < sim.gaussianRmse, `Expected robust Student-t/Huber EnKF (${sim.robustRmse}) < Gaussian EnKF (${sim.gaussianRmse})`);
  assert.ok(sim.conformalCoveragePct >= 80, `Expected high conformal empirical coverage, got ${sim.conformalCoveragePct}%`);
  assert.ok(sim.falseAlarmCountConformal <= sim.falseAlarmCountGaussian);
});

