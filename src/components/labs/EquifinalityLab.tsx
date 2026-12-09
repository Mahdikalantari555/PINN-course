import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  IdentifiabilityMode,
  evaluateVanishingPhysicsLoss,
  getOodArchitectureComparison,
  simulateEquifinalityTrap,
} from '../../engine/diagnosticsEngine';

type TrapTab = 'equifinality' | 'vanishing' | 'loyo';

export function EquifinalityLab() {
  const [tab, setTab] = useState<TrapTab>('equifinality');

  // D1 Equifinality controls
  const [mode, setMode] = useState<IdentifiabilityMode>('free_kappa');
  const [chronicSalinity, setChronicSalinity] = useState<number>(0.34);
  const [ratoonVigor, setRatoonVigor] = useState<number>(0.88);
  const [acutePulse, setAcutePulse] = useState<number>(0.32);

  // E4 Vanishing Physics Loss controls
  const [lambdaPhys, setLambdaPhys] = useState<number>(1.0);
  const [scaleNormalized, setScaleNormalized] = useState<boolean>(false);

  // OOD / LOYO controls
  const [droughtShift, setDroughtShift] = useState<number>(0.8);

  const eqRes = useMemo(
    () => simulateEquifinalityTrap(chronicSalinity, ratoonVigor, acutePulse, mode),
    [chronicSalinity, ratoonVigor, acutePulse, mode],
  );
  const vanRes = useMemo(
    () => evaluateVanishingPhysicsLoss({ lambdaPhys, scaleNormalized }),
    [lambdaPhys, scaleNormalized],
  );
  const oodList = useMemo(() => getOodArchitectureComparison(droughtShift), [droughtShift]);

  const W = 560;
  const H = 240;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const mapX = (day: number) => padL + (day / 180) * plotW;
  const mapY = (val: number) => padT + (1 - Math.max(0, Math.min(1, val))) * plotH;

  return (
    <div
      data-testid="lab-equifinality"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            آزمایشگاه ۴ — تله هم‌ارزی (D1)، ناپدیدشدن زیان فیزیکی (E4) و تعمیم LOYO
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            مبتنی بر یافته‌های واقعی ریپوی PINN شما (Research/README, 14_PISSM) + DifferLand و DMC-MTL
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'equifinality'}
            onClick={() => setTab('equifinality')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'equifinality' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ۱. تله هم‌ارزی (D1)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'vanishing'}
            onClick={() => setTab('vanishing')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'vanishing' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ۲. ناپدیدشدن زیان (E4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'loyo'}
            onClick={() => setTab('loyo')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'loyo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ۳. آزمون سال خشک (LOYO)
          </button>
        </div>
      </div>

      {/* TAB 1: EQUIFINALITY TRAP (D1) */}
      {tab === 'equifinality' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
            <div
              className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
                mode === 'free_kappa'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {mode === 'free_kappa' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              )}
              <span>{eqRes.verdict}</span>
            </div>

            {/* Estimated stress vs True stress plot */}
            <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">تنش بازیابی‌شده توسط مدل در برابر تنش واقعی مزرعه (شوری مزمن + شوک آبی تیرماه)</span>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block w-4 h-0.5 bg-[#059669]" />
                    <span>تنش واقعی</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`inline-block w-4 h-0.5 ${mode === 'free_kappa' ? 'bg-[#DC2626]' : 'bg-[#1D4ED8]'}`}
                    />
                    <span>{mode === 'free_kappa' ? 'برآورد با κ آزاد (خطای بلعیدن شوری)' : 'برآورد با κ مشترک + α علّی'}</span>
                  </span>
                </div>
              </div>

              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                {[0, 0.25, 0.5, 0.75, 1].map((v) => {
                  const y = mapY(v);
                  return (
                    <g key={v}>
                      <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" />
                      <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fill="#64748B" fontFamily="IBM Plex Mono">
                        {v.toFixed(2)}
                      </text>
                    </g>
                  );
                })}
                {/* True total stress */}
                <path
                  d={eqRes.series
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.day).toFixed(1)} ${mapY(pt.trueTotalStress).toFixed(1)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.4"
                />
                {/* Model estimated stress */}
                <path
                  d={eqRes.series
                    .map((pt, i) => {
                      const val =
                        mode === 'free_kappa'
                          ? pt.estimatedStressFree
                          : pt.estimatedStressIdentifiable;
                      return `${i === 0 ? 'M' : 'L'} ${mapX(pt.day).toFixed(1)} ${mapY(val).toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke={mode === 'free_kappa' ? '#DC2626' : '#1D4ED8'}
                  strokeWidth="2.4"
                  strokeDasharray={mode === 'free_kappa' ? '6 4' : undefined}
                />
                {[0, 45, 90, 135, 180].map((d) => (
                  <text key={d} x={mapX(d)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="#64748B">
                    روز {d}
                  </text>
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-lg border border-slate-200 p-2.5">
                <div className="text-slate-500">نرخ رشد برآوردی (κ̂ در برابر واقعی 0.048)</div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {eqRes.fittedKappa.toFixed(4)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5">
                <div className="text-slate-500">ظرفیت راتون علّی (α_{'{f,c}'})</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#1D4ED8] mt-0.5">
                  {eqRes.estimatedAlpha.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-2.5">
                <div className="text-slate-500">بازیافت تنش شوری مزمن</div>
                <div
                  className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
                    eqRes.salinityDetectionRecall > 70 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {eqRes.salinityDetectionRecall}%
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                ساختار شناسایی‌پذیری مدل
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('free_kappa')}
                  className={`text-right px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    mode === 'free_kappa'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  حالت آسیب‌پذیر: κ آزاد برای هر مزرعه
                </button>
                <button
                  type="button"
                  onClick={() => setMode('pooled_kappa_causal_alpha')}
                  className={`text-right px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    mode === 'pooled_kappa_causal_alpha'
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  راه‌حل PISSM: κ مشترک + α کران‌دار علّی
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="eq-salinity" className="font-semibold text-slate-700">شدت شوری مزمن خاک</label>
                <span className="tabular-nums font-semibold text-amber-700">
                  <span dir="ltr" className="font-mono inline-block">{Math.round(chronicSalinity * 100)}%</span> افت
                </span>
              </div>
              <input id="eq-salinity" type="range" min={0} max={0.55} step={0.02} value={chronicSalinity} onChange={(e) => setChronicSalinity(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="eq-ratoon" className="font-semibold text-slate-700">قدرت ذاتی چرخه/راتون (α واقعی)</label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">{ratoonVigor.toFixed(2)}</span>
              </div>
              <input id="eq-ratoon" type="range" min={0.72} max={1.15} step={0.02} value={ratoonVigor} onChange={(e) => setRatoonVigor(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="eq-pulse" className="font-semibold text-slate-700">شوک کم‌آبی حاد تیرماه</label>
                <span className="font-mono tabular-nums font-semibold text-slate-900">{Math.round(acutePulse * 100)}%</span>
              </div>
              <input id="eq-pulse" type="range" min={0} max={0.6} step={0.05} value={acutePulse} onChange={(e) => setAcutePulse(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VANISHING PHYSICS LOSS (E4) */}
      {tab === 'vanishing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">سهم واقعی زیان فیزیکی از کل تابع زیان</span>
                <span className="font-mono tabular-nums text-[#1D4ED8]">{vanRes.physicsSharePercent}%</span>
              </div>
              <div className="w-full h-7 rounded-lg bg-slate-100 overflow-hidden flex border border-slate-200">
                <div
                  className="bg-amber-500 h-full transition-all duration-200 flex items-center justify-center text-[11px] font-semibold text-white overflow-hidden"
                  style={{ width: `${Math.max(5, 100 - vanRes.physicsSharePercent)}%` }}
                >
                  داده ({(100 - vanRes.physicsSharePercent).toFixed(1)}%)
                </div>
                <div
                  className="bg-[#1D4ED8] h-full transition-all duration-200 flex items-center justify-center text-[11px] font-semibold text-white overflow-hidden"
                  style={{ width: `${Math.max(1, vanRes.physicsSharePercent)}%` }}
                >
                  {vanRes.physicsSharePercent >= 12 ? `فیزیک (${vanRes.physicsSharePercent}%)` : ''}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-slate-500">زیان داده (L_data)</div>
                <div className="text-base font-bold font-mono tabular-nums text-amber-700 mt-1">
                  {vanRes.dataLoss.toFixed(4)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-slate-500">زیان خام فیزیک</div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-800 mt-1">
                  {vanRes.rawPhysicsLoss.toFixed(5)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-slate-500">سهم فیزیک (%)</div>
                <div
                  className={`text-base font-bold font-mono tabular-nums mt-1 ${
                    vanRes.physicsSharePercent < 1.5
                      ? 'text-red-600'
                      : vanRes.physicsSharePercent <= 62
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {vanRes.physicsSharePercent}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-slate-500">بهبود Δ AUPRC</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#1D4ED8] mt-1">
                  {vanRes.auprcLiftOverBaseline >= 0 ? '+' : ''}
                  {vanRes.auprcLiftOverBaseline.toFixed(4)}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-7 text-slate-700">
              <strong className="text-slate-900">تشخیص فعلی: {vanRes.diagnosis}</strong>
              <p className="mt-1">
                در حالت بی‌مقیاس (پیش‌فرض خام ریپوی شما با <span className="font-mono">λ=1.0</span>)، چون گام روزانه <span className="font-mono">ΔB ≈ 0.01</span> به توان دو می‌رسد، زیان فیزیکی از مرتبه <span className="font-mono">0.00018</span> است و سهمش به <strong>۰٫۱۴٪</strong> سقوط می‌کند — دقیقاً مطابق یافته E4 شما (<span className="font-mono">≤ 0.2%</span> و <span className="font-mono">Δ AUPRC = 0.0000</span>). حالا کلید «بی‌بعدسازی و هم‌مقیاس‌سازی» را روشن کنید و اثر آن را ببینید!
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 p-3">
              <label htmlFor="e4-norm" className="text-xs font-semibold text-slate-800 cursor-pointer">
                بی‌بعدسازی و هم‌مقیاس‌سازی (Nondim)
              </label>
              <button
                id="e4-norm"
                type="button"
                role="switch"
                aria-checked={scaleNormalized}
                onClick={() => setScaleNormalized((v) => !v)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  scaleNormalized ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {scaleNormalized ? 'فعال' : 'خاموش (حالت E4)'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="e4-lambda" className="font-semibold text-slate-700">وزن زیان فیزیکی (λ_phys)</label>
                <span className="font-mono tabular-nums font-semibold text-[#1D4ED8]">{lambdaPhys.toFixed(2)}</span>
              </div>
              <input id="e4-lambda" type="range" min={0.05} max={5} step={0.05} value={lambdaPhys} onChange={(e) => setLambdaPhys(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-xs leading-6 text-slate-600">
              <strong className="text-slate-900 block mb-1">تله دوطرفه قید نرم:</strong>
              اگر سهم فیزیک زیر ۱٪ باشد بی‌اثر است (تله E4)؛ و اگر بالای ۶۵٪ برود، مدل ناهنجاری‌های واقعی مزرعه را بیش‌ازحد صاف می‌کند. به همین دلیل مدل‌های ساختاری (DMC-MTL / DifferLand) مطمئن‌ترند.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LOYO / UNSEEN DROUGHT COMPARISON */}
      {tab === 'loyo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-3">
            <div className="text-xs font-semibold text-slate-900">
              مقایسه خطای پیش‌بینی در سال خشک دیده‌نشده (LOYO / OOD Climate Shift)
            </div>
            <div className="space-y-3">
              {oodList.map((item) => {
                const barPct = Math.min(100, (item.unseenDroughtRmse / 0.62) * 100);
                const isBest = item.id === 'differland-dmc';
                return (
                  <div key={item.id} className="rounded-lg border border-slate-200 p-3.5 bg-[#FCFDFE]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">{item.name}</span>
                      <span className="text-slate-500">{item.source}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            isBest ? 'bg-emerald-600' : item.id === 'pure-dl' ? 'bg-red-500' : 'bg-[#1D4ED8]'
                          }`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                      <span dir="ltr" className="font-mono tabular-nums text-xs font-bold text-slate-900 w-24 text-left">
                        RMSE: {item.unseenDroughtRmse.toFixed(3)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>خطای سال عادی: <span className="font-mono tabular-nums">{item.inYearRmse.toFixed(3)}</span></span>
                      <span className={item.physicsViolationRate === 0 ? 'text-emerald-700 font-semibold' : 'text-red-600'}>
                        نرخ نقض فیزیک (ETa&gt;ETx): <span className="font-mono tabular-nums">{item.physicsViolationRate}%</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="loyo-shift" className="font-semibold text-slate-700">شدت خشکسالی سال دیده‌نشده (OOD Shift)</label>
                <span className="font-mono tabular-nums font-semibold text-red-600">{Math.round(droughtShift * 100)}%</span>
              </div>
              <input id="loyo-shift" type="range" min={0} max={1} step={0.05} value={droughtShift} onChange={(e) => setDroughtShift(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-xs leading-6 text-slate-600 space-y-2">
              <strong className="text-slate-900 block">منبع این مقایسه:</strong>
              <p>
                در مقاله <strong>DMC-MTL (Solow et al., IJCAI 2026)</strong> هنگام انتقال به اقلیم دیده‌نشده، خطای Deep-MTL به ۹۶٫۲ روز و PINN نرم به ۶۰٫۵ روز جهش کرد اما مدل پارامترپویای کران‌دار فقط ۸٫۸ روز خطا داشت.
              </p>
              <p>
                در <strong>DifferLand (2024)</strong> نیز ثابت شد کوچک و یکنوا نگه داشتن تابع Ks نرخ نقض فیزیک را صفر نگه می‌دارد.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
