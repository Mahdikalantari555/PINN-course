import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { simulateStiffOdeSolvers } from '../../engine/advancedSitsEngine';

export function SolversAndAssimLab() {
  const [stiffnessLambda, setStiffnessLambda] = useState<number>(18);
  const [stepSizeH, setStepSizeH] = useState<number>(0.12);
  const [horizonT, setHorizonT] = useState<number>(2.0);
  const [latentWidth, setLatentWidth] = useState<number>(96);

  const res = useMemo(
    () =>
      simulateStiffOdeSolvers({
        stiffnessLambda,
        stepSizeH,
        horizonT,
        latentWidth,
      }),
    [stiffnessLambda, stepSizeH, horizonT, latentWidth],
  );

  const W = 560;
  const H = 250;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yMin = -0.8;
  const yMax = 1.6;
  const mapX = (t: number) => padL + (t / horizonT) * plotW;
  const mapY = (v: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, v));
    return padT + ((yMax - clamped) / (yMax - yMin)) * plotH;
  };

  const toPolyline = (pick: (p: (typeof res.points)[number]) => number) =>
    res.points.map((p) => `${mapX(p.t).toFixed(1)},${mapY(pick(p)).toFixed(1)}`).join(' ');

  return (
    <div
      data-testid="lab-solvers-stiffness"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            آزمایشگاه ۶ — حل‌گرهای معادله دیفرانسیل، سختی عددی و حافظه BPTT در برابر Adjoint
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            آزمون پایداری گام زمانی روی معادله سخت رطوبت خاک / دینامیک سریع (فصل‌های ۱۲ و ۱۳)
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
          <span dir="ltr" className="inline-block">
            h · |λ| = {res.stabilityFactor} (Euler ≤ 2.00 · RK4 ≤ 2.78)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Visual Stage (Left/Main) */}
        <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
          <div
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
              !res.eulerStable
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            {!res.eulerStable ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            )}
            <span>
              {!res.eulerStable
                ? `ناپایداری صریح رخ داد! مقدار h·|λ| = ${res.stabilityFactor} از آستانه ۲٫۰۰ عبور کرده است. حل اویلر صریح نوسان و انفجار می‌کند${
                    !res.rk4Stable ? ' (حتی RK4 از ۲٫۷۸ رد شده و ناپایدار شده است!)' : ' (RK4 هنوز درون مرز است).'
                  } اما حل‌گر ضمنی (Backward Euler) کاملاً پایدار مانده است.`
                : `در ناحیه پایدار هستید (h·|λ| = ${res.stabilityFactor} ≤ 2.00). اکنون گام h یا سختی λ را بیشتر کنید تا انفجار حل‌گر صریح را ببینید.`}
            </span>
          </div>

          {/* Trajectory Comparison Chart */}
          <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                مقایسه حل دقیق با اویلر صریح، RK4 و حل‌گر ضمنی روی معادله سخت
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#0F172A]" />
                  <span>حل مرجع</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#DC2626]" />
                  <span>Euler صریح</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#D97706]" />
                  <span>RK4 صریح</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#059669]" />
                  <span>Implicit (ضمنی)</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
              {[-0.5, 0, 0.5, 1.0, 1.5].map((v) => {
                const y = mapY(v);
                return (
                  <g key={v}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                    <text
                      x={padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="10"
                      direction="ltr"
                      unicodeBidi="bidi-override"
                      className="fill-slate-400 font-mono"
                    >
                      {v.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {[0, 0.5, 1, 1.5, 2.0]
                .filter((t) => t <= horizonT + 0.01)
                .map((t) => {
                  const x = mapX(t);
                  return (
                    <text
                      key={t}
                      x={x}
                      y={H - 8}
                      textAnchor="middle"
                      fontSize="10"
                      direction="ltr"
                      unicodeBidi="bidi-override"
                      className="fill-slate-400 font-mono"
                    >
                      t={t.toFixed(1)}
                    </text>
                  );
                })}

              <polyline fill="none" stroke="#0F172A" strokeWidth="2.5" points={toPolyline((p) => p.exact)} />
              <polyline
                fill="none"
                stroke="#DC2626"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                points={toPolyline((p) => p.euler)}
              />
              <polyline fill="none" stroke="#D97706" strokeWidth="1.8" points={toPolyline((p) => p.rk4)} />
              <polyline fill="none" stroke="#059669" strokeWidth="2.2" points={toPolyline((p) => p.implicit)} />
            </svg>
          </div>

          {/* 4-Card Metrics & BPTT vs Adjoint Memory */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">خطای Euler (صریح)</div>
              <div
                dir="ltr"
                className={`mt-1 text-base font-bold font-mono tabular-nums text-right ${
                  res.eulerStable ? 'text-slate-900' : 'text-red-700'
                }`}
              >
                {res.eulerStable ? res.eulerRmse.toFixed(3) : 'BLOWUP'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{res.eulerStable ? 'پایدار' : 'ناپایدار'}</div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">خطای RK4 / Implicit</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-700 text-right">
                {res.implicitRmse.toFixed(3)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                RK4: <span dir="ltr" className="font-mono inline-block">{res.rk4Stable ? res.rk4Rmse.toFixed(3) : 'ناپایدار'}</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">حافظه پس‌انتشار BPTT</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-amber-700 text-right">
                {res.bpttMemoryMb} MB
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                رشد خطی O({res.stepCount} گام)
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">حافظه روش Adjoint</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-[#1D4ED8] text-right">
                {res.adjointMemoryMb} MB
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">ثابت O(1) مستقل از T</div>
            </div>
          </div>
        </div>

        {/* Controls Deck */}
        <div className="lg:col-span-4 p-5 space-y-5 bg-[#F8FAFC]/60">
          <div className="text-xs font-bold text-slate-900">پارامترهای حل‌گر و سیستم دینامیک</div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-lambda" className="font-medium text-slate-700">
                نرخ سختی سیستم (λ سریع)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                {stiffnessLambda} day⁻¹
              </span>
            </div>
            <input
              id="slider-lambda"
              type="range"
              min={2}
              max={36}
              step={1}
              value={stiffnessLambda}
              onChange={(e) => setStiffnessLambda(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
            <p className="text-[11px] text-slate-500 leading-5">
              نشان‌دهنده سرعت فرایند تند مثل خشک‌شدن سطح خاک در گرمای اهواز در کنار رشد کند تاج.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-stepsize" className="font-medium text-slate-700">
                اندازه گام زمانی (Step Size h)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                {stepSizeH.toFixed(2)} day
              </span>
            </div>
            <input
              id="slider-stepsize"
              type="range"
              min={0.02}
              max={0.28}
              step={0.01}
              value={stepSizeH}
              onChange={(e) => setStepSizeH(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-horizon" className="font-medium text-slate-700">
                طول افق انتگرال‌گیری (Horizon T)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                {horizonT.toFixed(1)}
              </span>
            </div>
            <input
              id="slider-horizon"
              type="range"
              min={1.0}
              max={4.0}
              step={0.5}
              value={horizonT}
              onChange={(e) => setHorizonT(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-width" className="font-medium text-slate-700">
                عرض حالت پنهان شبکه (Neural ODE)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                H = {latentWidth}
              </span>
            </div>
            <input
              id="slider-width"
              type="range"
              min={32}
              max={256}
              step={32}
              value={latentWidth}
              onChange={(e) => setLatentWidth(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-600 leading-6 space-y-1.5">
            <div className="font-bold text-slate-900">نتیجه کلیدی برای پیاده‌سازی:</div>
            <p>
              وقتی <span dir="ltr" className="font-mono inline-block">h · λ &gt; 2.0</span> می‌شود، گرادیان BPTT اویلر یا منفجر می‌شود یا مجبور است گام‌ها را ریز کند که حافظه را <span dir="ltr" className="font-mono inline-block">{res.bpttMemoryMb} MB</span> بالا می‌برد؛ راه علمی ترکیب حل ضمنی/نمایی و Checkpointed Adjoint است.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
