import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  RatoonStage,
  simulateKhuzestanSugarcane,
} from '../../engine/sugarcaneEngine';

const RATOON_OPTIONS: { value: RatoonStage; label: string }[] = [
  { value: 'plant', label: 'گیاهچه (Plant)' },
  { value: 'R1', label: 'راتون ۱ (R1)' },
  { value: 'R2', label: 'راتون ۲ (R2)' },
  { value: 'R3', label: 'راتون ۳ (R3)' },
  { value: 'R4', label: 'راتون ۴ (R4)' },
  { value: 'R5', label: 'راتون ۵ (R5)' },
];

export function KhuzestanSugarcaneLab() {
  const [soilSalinityEce, setSoilSalinityEce] = useState<number>(4.8);
  const [irrigationIntervalDays, setIrrigationIntervalDays] = useState<number>(13);
  const [ratoonStage, setRatoonStage] = useState<RatoonStage>('R2');
  const [julyHeatwave, setJulyHeatwave] = useState<boolean>(true);
  const [cloudGapDays, setCloudGapDays] = useState<number>(22);

  const sim = useMemo(
    () =>
      simulateKhuzestanSugarcane({
        soilSalinityEce,
        irrigationIntervalDays,
        ratoonStage,
        julyHeatwave,
        cloudGapDays,
      }),
    [soilSalinityEce, irrigationIntervalDays, ratoonStage, julyHeatwave, cloudGapDays],
  );

  const W = 580;
  const H1 = 215;
  const H2 = 195;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;

  const mapX = (day: number) => padL + (day / 210) * plotW;
  const mapY01 = (v: number, h: number) => padT + (1 - Math.max(0, Math.min(1, v))) * (h - padT - padB);

  const maxEt = Math.max(
    13,
    ...sim.daily.map((d) => Math.max(d.etxMm, d.etaPureNnMm)),
  );
  const mapYEt = (mm: number) => padT + (1 - Math.max(0, mm) / maxEt) * (H2 - padT - padB);

  // Build OU uncertainty ribbon path for Canopy Vigor B(t)
  const upperBand = sim.daily
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapY01(d.canopyVigorB + d.canopyUncertainty, H1).toFixed(1)}`)
    .join(' ');
  const lowerBand = [...sim.daily]
    .reverse()
    .map((d) => `L ${mapX(d.day).toFixed(1)} ${mapY01(d.canopyVigorB - d.canopyUncertainty, H1).toFixed(1)}`)
    .join(' ');
  const uncertaintyPolygon = `${upperBand} ${lowerBand} Z`;

  return (
    <div
      data-testid="lab-khuzestan-sugarcane"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            آزمایشگاه ۵ — شبیه‌ساز فیزیک‌مبنای نیشکر خوزستان (کشت و صنعت امیرکبیر)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            تلفیق PISSM + مطالعات دکتر حمزه (شوری ECe و CWSI راتون) + FAO-56 محلی (Veysi 2023) + Ky تیرماه (Motlagh 2026)
          </p>
        </div>
        <div dir="ltr" className="text-xs text-slate-600 font-mono tabular-nums">
          α_ratoon = {sim.metrics.ratoonAlpha.toFixed(2)} · AGDD = {sim.daily[sim.daily.length - 1].agdd}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Visual Stage (65%) */}
        <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
          {/* Top quantitative KPI strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
            <div className="rounded-lg border border-slate-200 p-2.5 bg-[#FCFDFE]">
              <div className="text-slate-500">عملکرد برآوردی نیشکر</div>
              <div dir="ltr" className="text-base font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
                {sim.metrics.estimatedYieldTonHa} <span className="text-[11px] font-normal">t/ha</span>
              </div>
              <div className="text-[11px] text-slate-500">
                افت کل: {sim.metrics.yieldLossPercent}% (هم‌افزایی <span dir="ltr" className="font-mono inline-block">-{sim.metrics.synergyPenaltyTonHa} t/ha</span>)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-2.5 bg-[#FCFDFE]">
              <div className="text-slate-500">میانگین CWSI (جولای–سپتامبر)</div>
              <div
                dir="ltr"
                className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
                  sim.metrics.meanJulySepCwsi >= 0.45 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {sim.metrics.meanJulySepCwsi.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-500">
                آستانه امیرکبیر: <span dir="ltr" className="font-mono inline-block">0.40–0.50</span> ({sim.metrics.cwsiExceedsThresholdDays} روز بالای آستانه)
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-2.5 bg-[#FCFDFE]">
              <div className="text-slate-500">تفکیک تنش (آبی / شوری)</div>
              <div dir="ltr" className="text-base font-bold font-mono tabular-nums text-[#1D4ED8] mt-0.5">
                {sim.metrics.waterStressLimitationPercent}% / {sim.metrics.salinityLimitationPercent}%
              </div>
              <div className="text-[11px] text-slate-500">سریع (Ks) در برابر کند (m_t)</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-2.5 bg-[#FCFDFE]">
              <div className="text-slate-500">روزهای نقض <span dir="ltr" className="font-mono inline-block">ETa &gt; ETx</span></div>
              <div dir="ltr" className="text-base font-bold font-mono tabular-nums mt-0.5">
                <span className="text-red-600">{sim.metrics.pureNnPhysicalViolations}</span>
                <span className="text-slate-400 mx-1">/</span>
                <span className="text-emerald-700">0</span>
              </div>
              <div className="text-[11px] text-slate-500">داده‌محور در برابر فیزیک‌مبنا</div>
            </div>
          </div>

          {/* Chart 1: Canopy Vigor B(t) + OU Band + Separated Fast Water vs Slow Salinity Stress */}
          <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                ۱. دینامیک پوشش تاج B(t) و تفکیک دو مقیاس زمانی تنش (آب سریع در برابر شوری کند)
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3.5 h-0.5 bg-[#059669]" />
                  <span>پوشش B(t) + باند OU</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3.5 h-0.5 bg-[#1D4ED8]" />
                  <span>تنش آبی سریع (1−Ks)</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3.5 h-0.5 bg-[#D97706]" />
                  <span>شوری ماندگار (1−m_t)</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H1}`} className="w-full h-auto block" role="img" aria-label="نمودار رشد تاج نیشکر و تفکیک تنش آب و شوری">
              {/* July-Sep critical window */}
              <rect
                x={mapX(91)}
                y={padT}
                width={mapX(182) - mapX(91)}
                height={H1 - padT - padB}
                fill="#FEF3C7"
                opacity="0.35"
              />
              {/* Cloud gap shade */}
              {cloudGapDays > 0 && (
                <rect
                  x={mapX(104)}
                  y={padT}
                  width={mapX(104 + cloudGapDays) - mapX(104)}
                  height={H1 - padT - padB}
                  fill="#94A3B8"
                  opacity="0.22"
                />
              )}

              {[0, 0.25, 0.5, 0.75, 1].map((v) => {
                const y = mapY01(v, H1);
                return (
                  <g key={v}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#64748B" fontFamily="IBM Plex Mono">
                      {v.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {/* OU uncertainty band */}
              <path d={uncertaintyPolygon} fill="#10B981" opacity="0.16" />

              {/* Canopy B(t) */}
              <path
                d={sim.daily
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapY01(d.canopyVigorB, H1).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#059669"
                strokeWidth="2.3"
              />

              {/* Fast water stress 1 - Ks */}
              <path
                d={sim.daily
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapY01(d.fastWaterStress, H1).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="1.9"
              />

              {/* Slow persistent salinity stress 1 - m_t */}
              <path
                d={sim.daily
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapY01(d.slowSalinityStress, H1).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#D97706"
                strokeWidth="2.1"
                strokeDasharray="5 4"
              />

              {/* Asynchronous HLS.L30 overpass dots along bottom axis */}
              {sim.daily
                .filter((d) => d.hasL30Pass)
                .map((d) => (
                  <circle key={`l30-${d.day}`} cx={mapX(d.day)} cy={H1 - padB} r="3" fill="#0F172A" />
                ))}

              {[
                { day: 15, label: 'آوریل' },
                { day: 75, label: 'ژوئن' },
                { day: 108, label: 'جولای (اوج Ky)' },
                { day: 150, label: 'آگوست' },
                { day: 195, label: 'اکتبر' },
              ].map((m) => (
                <text key={m.day} x={mapX(m.day)} y={H1 - 7} textAnchor="middle" fontSize="9.5" fill="#475569">
                  {m.label}
                </text>
              ))}
            </svg>
            <div className="mt-1 flex flex-wrap justify-between text-[11px] text-slate-500">
              <span>نقاط تیره روی محور افقی: گذرهای معتبر Landsat L30 (۱۶ روزه) · بخش خاکستری: شکاف ابری/غبار</span>
              <span>بخش زرد ملایم: پنجره بحرانی جولای–سپتامبر امیرکبیر</span>
            </div>
          </div>

          {/* Chart 2: ETa Physics-Constrained vs Pure Data-Driven NN */}
          <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                ۲. تبخیر-تعرق روزانه (mm/day): قید سخت 0 ≤ ETa ≤ ETx در برابر نقض فیزیکی شبکه داده‌محور
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3.5 h-0.5 bg-slate-500" />
                  <span>سقف پتانسیل ETx</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3.5 h-0.5 bg-[#1D4ED8]" />
                  <span>ETa فیزیک‌مبنا</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-3.5 h-0.5 bg-[#DC2626]" />
                  <span>شبکه داده‌محور خالص</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H2}`} className="w-full h-auto block" role="img" aria-label="مقایسه تبخیر-تعرق مدل فیزیک‌مبنا با مدل داده‌محور خالص">
              {[0, 4, 8, 12].map((mm) => {
                const y = mapYEt(mm);
                return (
                  <g key={mm}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#64748B" fontFamily="IBM Plex Mono">
                      {mm}
                    </text>
                  </g>
                );
              })}

              {/* Potential ETx ceiling */}
              <path
                d={sim.daily
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapYEt(d.etxMm).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#64748B"
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />

              {/* Pure Data-Driven NN (violates ETx in heatwave/cloud gap) */}
              <path
                d={sim.daily
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapYEt(d.etaPureNnMm).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#DC2626"
                strokeWidth="1.9"
                strokeDasharray="5 3"
              />

              {/* Physics-informed ETa */}
              <path
                d={sim.daily
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.day).toFixed(1)} ${mapYEt(d.etaPhysicsMm).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.3"
              />
            </svg>
          </div>
        </div>

        {/* Control Deck (35%) */}
        <div className="lg:col-span-4 p-5 bg-[#F8FAFC] space-y-4">
          {/* Salinity slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="khuz-ece" className="font-semibold text-slate-700">شوری خاک ناحیه ریشه (ECe)</label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-amber-700">{soilSalinityEce.toFixed(1)} dS/m</span>
            </div>
            <input
              id="khuz-ece"
              type="range"
              min={1.5}
              max={8.5}
              step={0.2}
              value={soilSalinityEce}
              onChange={(e) => setSoilSalinityEce(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span><span dir="ltr" className="font-mono inline-block">1.5</span> (غیرشور)</span>
              <span><span dir="ltr" className="font-mono inline-block">8.5 dS/m</span> (شوری شدید)</span>
            </div>
          </div>

          {/* Furrow irrigation interval */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="khuz-irrig" className="font-semibold text-slate-700">دوره آبیاری جویچه‌ای</label>
              <span className="tabular-nums font-bold text-[#1D4ED8]">هر {irrigationIntervalDays} روز</span>
            </div>
            <input
              id="khuz-irrig"
              type="range"
              min={6}
              max={22}
              step={1}
              value={irrigationIntervalDays}
              onChange={(e) => setIrrigationIntervalDays(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>۶ روز (منظم)</span>
              <span>۲۲ روز (تنش آبی شدید)</span>
            </div>
          </div>

          {/* Ratoon selector */}
          <div>
            <label htmlFor="khuz-ratoon" className="block text-xs font-semibold text-slate-700 mb-1.5">
              سن چرخه نیشکر (Plant در برابر Ratoon)
            </label>
            <select
              id="khuz-ratoon"
              value={ratoonStage}
              onChange={(e) => setRatoonStage(e.target.value as RatoonStage)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 cursor-pointer"
            >
              {RATOON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Cloud/dust gap slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="khuz-gap" className="font-semibold text-slate-700">شکاف ابری / گردوغبار HLS (تیرماه)</label>
              <span className="tabular-nums font-semibold text-slate-900">{cloudGapDays} روز</span>
            </div>
            <input
              id="khuz-gap"
              type="range"
              min={0}
              max={36}
              step={2}
              value={cloudGapDays}
              onChange={(e) => setCloudGapDays(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          {/* July heatwave switch */}
          <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 p-3">
            <label htmlFor="khuz-heat" className="text-xs font-semibold text-slate-800 cursor-pointer">
              موج گرمای شدید تیرماه (<span dir="ltr" className="font-mono inline-block">+4.6°C</span>)
            </label>
            <button
              id="khuz-heat"
              type="button"
              role="switch"
              aria-checked={julyHeatwave}
              onClick={() => setJulyHeatwave((v) => !v)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                julyHeatwave ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {julyHeatwave ? 'فعال' : 'عادی'}
            </button>
          </div>

          {/* Contextual scientific insight */}
          <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-xs leading-6 text-slate-600 space-y-2">
            <div className="flex items-start gap-2">
              {sim.metrics.pureNnPhysicalViolations > 0 ? (
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>
                مدل داده‌محور در <strong>{sim.metrics.pureNnPhysicalViolations} روز</strong> سقف فیزیکی <span className="font-mono">ETa ≤ ETx</span> را نقض کرد، اما مدل فیزیک‌مبنا دقیقاً <strong>۰ نقض</strong> دارد.
              </span>
            </div>
            <p className="pt-2 border-t border-slate-100">
              به دو منحنی نمودار بالا دقت کنید: <strong>تنش آبی (آبی)</strong> با هر نوبت آبیاری جویچه‌ای دندانه‌دار بالا و پایین می‌رود، اما <strong>شوری خاک (کهربایی)</strong> در کل فصل یک کفِ ثابت و ماندگار می‌سازد — دقیقاً همان تفکیک زمانی حاصل از مطالعات دکتر حمزه (2013/2016) و PISSM.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
