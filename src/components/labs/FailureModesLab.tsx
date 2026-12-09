import { useMemo, useState } from 'react';
import {
  simulateGradientPathology,
  simulateSpectralBias,
  simulateTemporalCausality,
} from '../../engine/diagnosticsEngine';

type FailureTab = 'spectral' | 'ntk' | 'causal';

export function FailureModesLab() {
  const [tab, setTab] = useState<FailureTab>('spectral');

  // Spectral bias controls
  const [highFreq, setHighFreq] = useState<number>(6);
  const [trainProgress, setTrainProgress] = useState<number>(0.65);
  const [fourierSigma, setFourierSigma] = useState<number>(5.0);

  // NTK gradient controls
  const [stiffness, setStiffness] = useState<number>(7);
  const [ntkBalancing, setNtkBalancing] = useState<boolean>(false);

  // Causal time weighting controls
  const [epsilon, setEpsilon] = useState<number>(2.5);
  const [causalEnabled, setCausalEnabled] = useState<boolean>(true);

  const spectral = useMemo(
    () => simulateSpectralBias(highFreq, trainProgress, fourierSigma),
    [highFreq, trainProgress, fourierSigma],
  );
  const gradient = useMemo(
    () => simulateGradientPathology(stiffness, ntkBalancing),
    [stiffness, ntkBalancing],
  );
  const causality = useMemo(
    () => simulateTemporalCausality(epsilon, causalEnabled),
    [epsilon, causalEnabled],
  );

  const W = 560;
  const H = 250;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  return (
    <div
      data-testid="lab-failure-modes"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            آزمایشگاه ۳ — تشخیص و درمان ۳ شکست بزرگ PINN
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            بر پایه Krishnapriyan (2021) و سه‌گانه Wang & Perdikaris (2021–2023)
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'spectral'}
            onClick={() => setTab('spectral')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'spectral' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ۱. بایاس طیفی + Fourier
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ntk'}
            onClick={() => setTab('ntk')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'ntk' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ۲. گرادیان و NTK
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'causal'}
            onClick={() => setTab('causal')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'causal' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ۳. علیت زمانی (Causal)
          </button>
        </div>
      </div>

      {/* TAB 1: SPECTRAL BIAS */}
      {tab === 'spectral' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                سیگنال چندفرکانسی: <span className="font-mono">sin(2πx) + 0.55·sin(2π·{highFreq}·x)</span>
              </span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 h-0.5 bg-[#059669]" />
                  <span>هدف واقعی</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 h-0.5 bg-[#DC2626]" />
                  <span>MLP معمولی (بایاس طیفی)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 h-0.5 bg-[#1D4ED8]" />
                  <span>PINN با Fourier Features</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg border border-slate-200 bg-[#FCFDFE]">
              {[-1.5, -0.75, 0, 0.75, 1.5].map((v) => {
                const y = padT + ((1.75 - v) / 3.5) * plotH;
                return (
                  <g key={v}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" direction="ltr" unicodeBidi="bidi-override" fontSize="9.5" fill="#64748B" fontFamily="IBM Plex Mono">
                      {v.toFixed(1)}
                    </text>
                  </g>
                );
              })}
              {/* Target */}
              <path
                d={spectral.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${(padL + p.x * plotW).toFixed(1)} ${(padT + ((1.75 - p.target) / 3.5) * plotH).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#059669"
                strokeWidth="2.2"
              />
              {/* Vanilla MLP */}
              <path
                d={spectral.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${(padL + p.x * plotW).toFixed(1)} ${(padT + ((1.75 - p.vanillaMlp) / 3.5) * plotH).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#DC2626"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              {/* Fourier PINN */}
              <path
                d={spectral.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${(padL + p.x * plotW).toFixed(1)} ${(padT + ((1.75 - p.fourierPinn) / 3.5) * plotH).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.2"
              />
            </svg>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-lg border border-slate-200 p-2.5">
                <div className="text-slate-500">بازیابی فرکانس بالا (MLP معمولی)</div>
                <div className="text-base font-bold font-mono tabular-nums text-red-600 mt-0.5">
                  {spectral.vanillaHighFreqRecovery}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5">
                <div className="text-slate-500">بازیابی فرکانس بالا (Fourier PINN)</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#1D4ED8] mt-0.5">
                  {spectral.fourierHighFreqRecovery}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5">
                <div className="text-slate-500">کاهش RMSE با Fourier</div>
                <div dir="ltr" className="text-base font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
                  {spectral.vanillaRmse.toFixed(3)} → {spectral.fourierRmse.toFixed(3)}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="spec-freq" className="font-semibold text-slate-700">فرکانس مؤلفه تند (k_high)</label>
                <span dir="ltr" className="font-mono tabular-nums font-semibold text-slate-900">{highFreq} Hz</span>
              </div>
              <input id="spec-freq" type="range" min={2} max={12} step={1} value={highFreq} onChange={(e) => setHighFreq(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="spec-prog" className="font-semibold text-slate-700">پیشرفت آموزش (Epoch Progress)</label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">{Math.round(trainProgress * 100)}%</span>
              </div>
              <input id="spec-prog" type="range" min={0.1} max={1} step={0.05} value={trainProgress} onChange={(e) => setTrainProgress(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="spec-sigma" className="font-semibold text-slate-700">پهنای باند فوریه (σ)</label>
                <span className="font-mono tabular-nums font-semibold text-[#1D4ED8]">{fourierSigma.toFixed(1)}</span>
              </div>
              <input id="spec-sigma" type="range" min={1} max={12} step={0.5} value={fourierSigma} onChange={(e) => setFourierSigma(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-xs leading-6 text-slate-600">
              <strong className="text-slate-900 block mb-1">تفسیر شهودی:</strong>
              با افزایش <span className="font-mono">k_high</span>، خط قرمز (MLP معمولی) فقط موج آرام را دنبال می‌کند و جزئیات تند را کاملاً نادیده می‌گیرد (بایاس طیفی). با هماهنگ کردن پهنای باند <span className="font-mono">σ</span> در Fourier Features، خط آبی بلافاصله جزئیات تند را شکار می‌کند.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GRADIENT PATHOLOGIES & NTK */}
      {tab === 'ntk' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900">توزیع بزرگی گرادیان‌ها (‖∇L_BC‖ در برابر ‖∇L_PDE‖)</span>
              <span className={`font-semibold ${gradient.statusText === 'متعادل' ? 'text-emerald-700' : 'text-red-600'}`}>
                وضعیت: {gradient.statusText} (نسبت {gradient.imbalanceRatio}×)
              </span>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg border border-slate-200 bg-[#FCFDFE]">
              {gradient.bins.map((bin, idx) => {
                const groupW = plotW / gradient.bins.length;
                const xBase = padL + idx * groupW;
                const barW = groupW * 0.34;
                const hPde = bin.pdeGrad * (plotH - 20);
                const hBc = bin.bcGrad * (plotH - 20);
                return (
                  <g key={bin.label}>
                    <rect
                      x={xBase + groupW * 0.12}
                      y={H - padB - hPde}
                      width={barW}
                      height={hPde}
                      rx="3"
                      fill="#1D4ED8"
                      opacity="0.85"
                    />
                    <rect
                      x={xBase + groupW * 0.52}
                      y={H - padB - hBc}
                      width={barW}
                      height={hBc}
                      rx="3"
                      fill="#DC2626"
                      opacity="0.8"
                    />
                    <text
                      x={xBase + groupW / 2}
                      y={H - 10}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#475569"
                      fontFamily="IBM Plex Mono"
                    >
                      {bin.label}
                    </text>
                  </g>
                );
              })}
              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#94A3B8" />
            </svg>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-xs bg-[#1D4ED8]" />
                <span>گرادیان معادله فیزیک (∇L_PDE)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-xs bg-[#DC2626]" />
                <span>گرادیان داده و شرط مرزی (∇L_BC/data)</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="ntk-stiff" className="font-semibold text-slate-700">سختی معادله (Stiffness)</label>
                <span dir="ltr" className="font-mono tabular-nums font-semibold text-slate-900">{stiffness} / 10</span>
              </div>
              <input id="ntk-stiff" type="range" min={1} max={10} step={1} value={stiffness} onChange={(e) => setStiffness(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 p-3">
              <label htmlFor="ntk-toggle" className="text-xs font-semibold text-slate-800 cursor-pointer">
                توازن پویای NTK / GradNorm
              </label>
              <button
                id="ntk-toggle"
                type="button"
                role="switch"
                aria-checked={ntkBalancing}
                onClick={() => setNtkBalancing((v) => !v)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  ntkBalancing ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {ntkBalancing ? 'فعال' : 'خاموش'}
              </button>
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-xs space-y-2 text-slate-600 leading-6">
              <div className="flex justify-between">
                <span>وزن جبرانی پیشنهادی NTK:</span>
                <span dir="ltr" className="font-mono tabular-nums font-bold text-[#1D4ED8]">{gradient.recommendedLambdaBc}×</span>
              </div>
              <p className="pt-2 border-t border-slate-100">
                وقتی دو توزیع آبی و قرمز چند مرتبه بزرگی از هم فاصله دارند، بهینه‌ساز فقط از جمله بزرگ‌تر پیروی می‌کند. فعال کردن توازن NTK هر دو توزیع را روی هم منطبق می‌کند.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TEMPORAL CAUSALITY */}
      {tab === 'causal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">خطای نسبی در برش‌های زمانی متوالی (از t=0 تا t=1)</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-3 h-3 rounded-xs bg-[#DC2626]" />
                  <span>PINN غیرعلّی (Standard)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-3 h-3 rounded-xs bg-[#059669]" />
                  <span>Causal PINN (وزن‌دهی علّی)</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg border border-slate-200 bg-[#FCFDFE]">
              {causality.map((sl, idx) => {
                const groupW = plotW / causality.length;
                const x = padL + idx * groupW;
                const hStd = Math.min(1, sl.nonCausalError) * (plotH - 20);
                const hCau = Math.min(1, sl.causalError) * (plotH - 20);
                return (
                  <g key={sl.tLabel}>
                    <rect x={x + 4} y={H - padB - hStd} width={groupW * 0.36} height={hStd} rx="2" fill="#DC2626" opacity="0.75" />
                    <rect x={x + groupW * 0.44} y={H - padB - hCau} width={groupW * 0.36} height={hCau} rx="2" fill="#059669" opacity="0.88" />
                    <text x={x + groupW / 2} y={H - 10} textAnchor="middle" fontSize="9.5" fill="#475569" fontFamily="IBM Plex Mono">
                      {sl.tLabel}
                    </text>
                  </g>
                );
              })}
              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#94A3B8" />
            </svg>

            {/* Causal weight strip */}
            <div>
              <div className="text-xs font-medium text-slate-600 mb-1.5">
                دروازه وزن علّی <span className="font-mono">w_i = exp(-ε Σ L_k)</span> در طول زمان:
              </div>
              <div className="grid grid-cols-10 gap-1">
                {causality.map((sl) => (
                  <div
                    key={sl.tIndex}
                    className="rounded border border-slate-200 p-1.5 text-center font-mono tabular-nums text-[10px]"
                    style={{
                      backgroundColor: `rgba(29, 78, 216, ${Math.max(0.08, sl.causalWeight * 0.35)})`,
                      color: sl.causalWeight > 0.55 ? '#1E3A8A' : '#475569',
                    }}
                  >
                    {sl.causalWeight.toFixed(2)}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 p-3">
              <label htmlFor="causal-toggle" className="text-xs font-semibold text-slate-800 cursor-pointer">
                وزن‌دهی علّی (Causal Weighting)
              </label>
              <button
                id="causal-toggle"
                type="button"
                role="switch"
                aria-checked={causalEnabled}
                onClick={() => setCausalEnabled((v) => !v)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  causalEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {causalEnabled ? 'فعال' : 'خاموش'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="causal-eps" className="font-semibold text-slate-700">سخت‌گیری علیت (ε)</label>
                <span className="font-mono tabular-nums font-semibold text-[#1D4ED8]">{epsilon.toFixed(1)}</span>
              </div>
              <input id="causal-eps" type="range" min={0.2} max={5} step={0.2} value={epsilon} onChange={(e) => setEpsilon(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-xs leading-6 text-slate-600">
              <strong className="text-slate-900 block mb-1">چرا این در نیشکر حیاتی است؟</strong>
              رشد گیاه از ابتدای فصل به انتها پیش می‌رود. وزن‌دهی علّی ابتدا مرحله استقرار تاج را دقیق قفل می‌کند و سپس اجازه می‌دهد خطای ماه‌های تابستان (جولای–سپتامبر) وارد گرادیان شود.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
