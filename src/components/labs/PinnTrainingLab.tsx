import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, StepForward, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  ActivationType,
  PinnConfig,
  PinnState,
  ProblemType,
  computeExtrapolationRMSE,
  createPinnState,
  sampleCurve,
  stepPinn,
} from '../../engine/pinnEngine';

interface PinnTrainingLabProps {
  mode: 'forward' | 'inverse';
}

export function PinnTrainingLab({ mode }: PinnTrainingLabProps) {
  const [problem, setProblem] = useState<ProblemType>('oscillator');
  const [activation, setActivation] = useState<ActivationType>('tanh');
  const [lambdaPde, setLambdaPde] = useState<number>(mode === 'inverse' ? 1.5 : 1.2);
  const [dataPointsCount, setDataPointsCount] = useState<number>(mode === 'inverse' ? 14 : 7);
  const [noiseLevel, setNoiseLevel] = useState<number>(mode === 'inverse' ? 0.04 : 0.02);
  const [trueParam, setTrueParam] = useState<number>(problem === 'oscillator' ? 1.8 : 6.0);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [, setTick] = useState<number>(0);

  const buildConfig = (): PinnConfig => ({
    problem,
    activation,
    hiddenUnits: 20,
    lambdaPde,
    lambdaIc: 2.0,
    learningRate: 0.025,
    dataPointsCount,
    noiseLevel,
    inverseMode: mode === 'inverse',
    trueParam,
    fixedParam: problem === 'oscillator' ? 16 : 0.15,
    seed: mode === 'inverse' ? 77 : 42,
  });

  const stateRef = useRef<PinnState>(createPinnState(buildConfig()));

  // Reset network cleanly whenever structural config changes
  const resetSimulation = (override?: Partial<PinnConfig>) => {
    setIsRunning(false);
    const nextCfg = { ...buildConfig(), ...override };
    stateRef.current = createPinnState(nextCfg);
    setTick((t) => t + 1);
  };

  useEffect(() => {
    const nextTrue = problem === 'oscillator' ? 1.8 : 6.0;
    setTrueParam(nextTrue);
    resetSimulation({
      problem,
      trueParam: nextTrue,
      fixedParam: problem === 'oscillator' ? 16 : 0.15,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem, mode]);

  useEffect(() => {
    resetSimulation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activation, lambdaPde, dataPointsCount, noiseLevel, trueParam]);

  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    const loop = () => {
      if (stateRef.current.epoch >= 900) {
        setIsRunning(false);
        return;
      }
      stepPinn(stateRef.current, 12);
      setTick((t) => t + 1);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isRunning]);

  const handleStep = () => {
    setIsRunning(false);
    stepPinn(stateRef.current, 25);
    setTick((t) => t + 1);
  };

  const state = stateRef.current;
  const curve = useMemo(() => sampleCurve(state, 90), [state, state.epoch]);
  const metrics = useMemo(() => computeExtrapolationRMSE(state), [state, state.epoch]);
  const lastLoss = state.history[state.history.length - 1];

  // SVG Coordinate mapping for Main Trajectory Plot
  const W = 560;
  const H = 260;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yMin = problem === 'oscillator' ? -1.15 : -0.05;
  const yMax = problem === 'oscillator' ? 1.25 : 1.15;
  const mapX = (t: number) => padL + t * plotW;
  const mapY = (u: number) => {
    const clamped = Math.max(yMin - 0.3, Math.min(yMax + 0.3, u));
    return padT + ((yMax - clamped) / (yMax - yMin)) * plotH;
  };

  const exactPath = curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.t).toFixed(1)} ${mapY(pt.uExact).toFixed(1)}`)
    .join(' ');
  const predPath = curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.t).toFixed(1)} ${mapY(pt.uPred).toFixed(1)}`)
    .join(' ');

  // Loss history mini-chart (log10 scale)
  const LH = 128;
  const hist = state.history;
  const maxEp = Math.max(50, state.epoch);
  const mapLX = (ep: number) => padL + (ep / maxEp) * plotW;
  const mapLY = (val: number) => {
    const lg = Math.log10(Math.max(1e-5, val));
    const clamped = Math.max(-4.5, Math.min(1.5, lg));
    return 14 + ((1.5 - clamped) / 6) * (LH - 34);
  };
  const dataLossPath = hist
    .map((h, i) => `${i === 0 ? 'M' : 'L'} ${mapLX(h.epoch).toFixed(1)} ${mapLY(h.data).toFixed(1)}`)
    .join(' ');
  const pdeLossPath = hist
    .map((h, i) => `${i === 0 ? 'M' : 'L'} ${mapLX(h.epoch).toFixed(1)} ${mapLY(h.pde).toFixed(1)}`)
    .join(' ');

  const isReluWarning = activation === 'relu' && problem === 'oscillator';
  const isPureNn = lambdaPde === 0;
  const obsBoundaryT = mode === 'inverse' ? 0.85 : 0.45;
  const paramErrorPct = Math.abs((state.learnedParam - trueParam) / Math.max(0.01, trueParam)) * 100;

  return (
    <div
      data-testid={mode === 'forward' ? 'lab-forward-pinn' : 'lab-inverse-pinn'}
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            {mode === 'forward'
              ? 'آزمایشگاه ۱ — استودیو آموزش واقعی PINN در مرورگر (Forward ODE)'
              : 'آزمایشگاه ۲ — کشف پارامتر فیزیکی مجهول در حضور نویز (Inverse PINN)'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {problem === 'oscillator'
              ? 'معادله نوسانگر میرا: u″ + μ·u′ + 16·u = 0 (مرتبه دوم — آزمون واقعی Autodiff و ReLU)'
              : 'معادله رشد لجستیک تاج نیشکر: dB/dt = κ·(1 − s)·B·(1 − B) (مدل کاهش‌یافته PISSM)'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setProblem('oscillator')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              problem === 'oscillator'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            نوسانگر میرا (مرتبه ۲)
          </button>
          <button
            type="button"
            onClick={() => setProblem('logistic')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              problem === 'logistic'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            رشد تاج نیشکر (مرتبه ۱)
          </button>
        </div>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Stage (65%) */}
        <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
          {/* Status alerts */}
          {isReluWarning && (
            <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <div>
                <span className="font-semibold">هشدار علمی ReLU: </span>
                مشتق دوم خروجی (<span className="font-mono">max|d²u/dt²| = {metrics.maxAbsD2u.toFixed(4)}</span>) دقیقاً صفر است!
                در معادله مرتبه دوم، PINN با ReLU نمی‌تواند جمله شتاب را ببیند و در برون‌یابی شکست می‌خورد.
              </div>
            </div>
          )}

          {isPureNn && (
            <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <span className="font-semibold">حالت شبکه داده‌محور محض (λ_PDE = 0): </span>
                قانون فیزیک خاموش است! شبکه فقط نقاط سمت چپ را حفظ می‌کند اما در ناحیه برون‌یابی (سمت راست) منحرف می‌شود.
              </div>
            </div>
          )}

          {/* Inverse parameter live card */}
          {mode === 'inverse' && (
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
              <div>
                <div className="text-xs text-slate-500">مقدار واقعی پنهان ({problem === 'oscillator' ? 'μ' : 'κ'})</div>
                <div className="text-lg font-bold font-mono tabular-nums text-emerald-700">
                  {trueParam.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">مقدار کشف‌شده توسط PINN</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#1D4ED8]">
                  {state.learnedParam.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">خطای نسبی کشف</div>
                <div className={`text-lg font-bold font-mono tabular-nums ${paramErrorPct < 10 ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {paramErrorPct.toFixed(1)}%
                </div>
              </div>
            </div>
          )}

          {/* Main Trajectory SVG */}
          <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                مقایسه حقیقت فیزیک با پیش‌بینی زنده شبکه (<span dir="ltr" className="font-mono tabular-nums inline-block">Epoch: {state.epoch}</span>)
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 h-0.5 bg-[#059669]" />
                  <span>حقیقت واقعی بدون نویز (پنهان از شبکه)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`inline-block w-4 h-0.5 ${isPureNn ? 'bg-[#DC2626] border-b border-dashed' : 'bg-[#1D4ED8]'}`}
                  />
                  <span>{isPureNn ? 'شبکه داده‌محور (Pure NN)' : 'پیش‌بینی PINN'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#D97706]" />
                  <span>مشاهدات نویزدار</span>
                </span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto block"
              role="img"
              aria-label="نمودار زنده آموزش PINN در برابر پاسخ واقعی بدون نویز"
            >
              {/* Extrapolation shaded zone */}
              <rect
                x={mapX(obsBoundaryT)}
                y={padT}
                width={mapX(1) - mapX(obsBoundaryT)}
                height={plotH}
                fill="#EFF6FF"
                opacity="0.7"
              />
              <text
                x={(mapX(obsBoundaryT) + mapX(1)) / 2}
                y={padT + 14}
                textAnchor="middle"
                fontSize="10"
                fill="#1E40AF"
              >
                ناحیه برون‌یابی (بدون داده مشاهده)
              </text>

              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + frac * plotH;
                const val = yMax - frac * (yMax - yMin);
                return (
                  <g key={frac}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" direction="ltr" unicodeBidi="bidi-override" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono">
                      {val.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Collocation points ticks along x axis */}
              {state.collocationPoints.map((tc, i) => (
                <line
                  key={i}
                  x1={mapX(tc)}
                  y1={H - padB}
                  x2={mapX(tc)}
                  y2={H - padB + 5}
                  stroke={lambdaPde > 0 ? '#1D4ED8' : '#CBD5E1'}
                  strokeWidth="1.2"
                />
              ))}

              {/* Axes */}
              <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#94A3B8" strokeWidth="1.2" />
              <line
                x1={mapX(obsBoundaryT)}
                y1={padT}
                x2={mapX(obsBoundaryT)}
                y2={H - padB}
                stroke="#60A5FA"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />

              {/* Exact analytical curve */}
              <path d={exactPath} fill="none" stroke="#059669" strokeWidth="2.4" />

              {/* Network prediction curve */}
              <path
                d={predPath}
                fill="none"
                stroke={isPureNn ? '#DC2626' : '#1D4ED8'}
                strokeWidth="2.4"
                strokeDasharray={isPureNn ? '6 4' : undefined}
              />

              {/* Data points */}
              {state.dataPoints.map((dp, idx) => (
                <circle
                  key={idx}
                  cx={mapX(dp.t)}
                  cy={mapY(dp.u)}
                  r="4"
                  fill="#D97706"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              ))}

              {/* X labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((tVal) => (
                <text
                  key={tVal}
                  x={mapX(tVal)}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748B"
                  fontFamily="IBM Plex Mono"
                >
                  t={tVal.toFixed(2)}
                </text>
              ))}
            </svg>

            <p className="mt-2 pt-2 border-t border-slate-100 text-[11px] leading-5 text-slate-600">
              {state.epoch === 0 ? (
                <>
                  <strong className="text-slate-800">راهنمای خط سبز:</strong> خط سبز منحنی واقعی و بی‌نویز طبیعت است که شبکه در آموزش آن را نمی‌بیند (فقط نقطه‌های نارنجی را می‌بیند). با تغییر اسلایدر، آموزش ریست می‌شود؛ دکمه <strong>«شروع آموزش»</strong> را بزنید تا منحنی آبی به خط سبز برسد.
                </>
              ) : isPureNn ? (
                <>
                  <strong className="text-red-700">تله بیش‌برازش روی نویز:</strong> چون وزن فیزیک صفر است، شبکه نقطه‌های نویزدار نارنجی را حفظ کرده و از خط سبز (حقیقت واقعی) منحرف شده است.
                </>
              ) : state.epoch < 350 ? (
                <>
                  <strong className="text-[#1D4ED8]">در حال انتشار قید فیزیک (Epoch {state.epoch}):</strong> شبکه هنوز به ۹۰۰ گام کامل نرسیده است؛ ادامه آموزش را بزنید تا در حضور نویز، قانون فیزیک منحنی آبی را روی خط سبز قفل کند.
                </>
              ) : noiseLevel >= 0.08 ? (
                <>
                  <strong className="text-slate-800">فیلترکردن نویز با قید فیزیک:</strong> در نویز بالا (<span dir="ltr" className="font-mono inline-block">σ={noiseLevel.toFixed(2)}</span>)، زیان داده (<span dir="ltr" className="font-mono inline-block">L_data</span>) منحنی را به سمت نقطه‌های پراکنده می‌کشد؛ برای نزدیک‌تر شدن خط آبی به خط سبز، وزن فیزیک (<span dir="ltr" className="font-mono inline-block">λ_PDE</span>) را بالاتر ببرید.
                </>
              ) : (
                <>
                  <strong className="text-emerald-700">همگرایی موفق:</strong> خط سبز معیار واقعی بی‌نویز است و منحنی آبی PINN علی‌رغم نویز نقطه‌های نارنجی روی آن منطبق شده است.
                </>
              )}
            </p>
          </div>

          {/* Log Loss Convergence Chart */}
          <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-xs">
              <span className="font-semibold text-slate-800">منحنی همگرایی تابع زیان (مقیاس لگاریتمی log₁₀)</span>
              <div className="flex items-center gap-3 font-mono tabular-nums text-slate-600">
                <span className="text-amber-700">L_data: {lastLoss.data.toExponential(1)}</span>
                <span className="text-[#1D4ED8]">L_PDE: {lastLoss.pde.toExponential(1)}</span>
              </div>
            </div>
            <svg viewBox={`0 0 ${W} ${LH}`} className="w-full h-auto block" role="img" aria-label="نمودار کاهش خطای داده و باقیمانده فیزیک">
              {[-4, -2, 0].map((exp) => {
                const y = mapLY(Math.pow(10, exp));
                return (
                  <g key={exp}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fill="#64748B" fontFamily="IBM Plex Mono">
                      10^{exp}
                    </text>
                  </g>
                );
              })}
              <path d={dataLossPath} fill="none" stroke="#D97706" strokeWidth="2" />
              {lambdaPde > 0 && <path d={pdeLossPath} fill="none" stroke="#1D4ED8" strokeWidth="2" />}
            </svg>
          </div>
        </div>

        {/* Control & Concept Deck (35%) */}
        <div className="lg:col-span-4 p-5 bg-[#F8FAFC] flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Playback buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isRunning ? 'توقف' : 'شروع آموزش'}</span>
              </button>
              <button
                type="button"
                onClick={handleStep}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>+۲۵ گام</span>
              </button>
              <button
                type="button"
                onClick={() => resetSimulation()}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازنشانی</span>
              </button>
            </div>

            {/* Activation selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                تابع فعال‌سازی شبکه (Activation)
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg">
                {(['tanh', 'sin', 'relu'] as ActivationType[]).map((act) => (
                  <button
                    key={act}
                    type="button"
                    onClick={() => setActivation(act)}
                    className={`py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                      activation === act
                        ? 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            {/* Lambda PDE slider */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor={`lambda-${mode}`} className="font-semibold text-slate-700">
                  وزن قانون فیزیک (λ_PDE)
                </label>
                <span className="font-mono tabular-nums text-[#1D4ED8] font-semibold">
                  {lambdaPde.toFixed(1)}
                </span>
              </div>
              <input
                id={`lambda-${mode}`}
                type="range"
                min={0}
                max={4}
                step={0.1}
                value={lambdaPde}
                onChange={(e) => setLambdaPde(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>0 (داده‌محور محض)</span>
                <span>4.0 (فیزیک قوی)</span>
              </div>
            </div>

            {/* Data count slider */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor={`ndata-${mode}`} className="font-semibold text-slate-700">
                  تعداد نقاط مشاهده (Data Points)
                </label>
                <span className="tabular-nums text-slate-900 font-semibold">
                  <span className="font-mono">{dataPointsCount}</span> نقطه
                </span>
              </div>
              <input
                id={`ndata-${mode}`}
                type="range"
                min={3}
                max={20}
                step={1}
                value={dataPointsCount}
                onChange={(e) => setDataPointsCount(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {/* Noise level slider */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor={`noise-${mode}`} className="font-semibold text-slate-700">
                  سطح نویز مشاهدات (σ_noise)
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">
                  {noiseLevel.toFixed(2)}
                </span>
              </div>
              <input
                id={`noise-${mode}`}
                type="range"
                min={0}
                max={0.15}
                step={0.01}
                value={noiseLevel}
                onChange={(e) => setNoiseLevel(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {mode === 'inverse' && (
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="true-param-inv" className="font-semibold text-slate-700">
                    مقدار واقعی پنهان ({problem === 'oscillator' ? 'μ واقعی' : 'κ واقعی'})
                  </label>
                  <span className="font-mono tabular-nums text-emerald-700 font-semibold">
                    {trueParam.toFixed(1)}
                  </span>
                </div>
                <input
                  id="true-param-inv"
                  type="range"
                  min={problem === 'oscillator' ? 0.8 : 3.5}
                  max={problem === 'oscillator' ? 3.5 : 8.5}
                  step={0.1}
                  value={trueParam}
                  onChange={(e) => setTrueParam(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Live diagnostic readout */}
          <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">خطای درون‌دامنه (In-domain RMSE)</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {metrics.inDomainRmse.toFixed(3)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">خطای برون‌یابی (Extrapolation RMSE)</span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  metrics.extrapolationRmse < 0.14 ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {metrics.extrapolationRmse.toFixed(3)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 text-slate-600 leading-6 flex items-start gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                {mode === 'forward'
                  ? 'نکته آزمایشی: روی «+۲۵ گام» یا «شروع آموزش» بزنید و خطای برون‌یابی را بین λ_PDE=0 و λ_PDE=1.2 مقایسه کنید.'
                  : 'نکته آزمایشی: حتی با نویز ۰٫۰۸، قید معادله دیفرانسیل مانع بیش‌برازش روی نویز می‌شود و پارامتر پنهان را بازیابی می‌کند.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
