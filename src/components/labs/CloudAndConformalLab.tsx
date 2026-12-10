import { useMemo, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { simulateMultiSensorAssimilation, waterCloudModelDb } from '../../engine/advancedSitsEngine';

export function CloudAndConformalLab() {
  const [cloudRate, setCloudRate] = useState<number>(0.4);
  const [cloudBiasSeverity, setCloudBiasSeverity] = useState<number>(2.1);
  const [sarWeight, setSarWeight] = useState<number>(0.85);
  const [alphaMiscoverage, setAlphaMiscoverage] = useState<number>(0.1);
  const [harvestDay, setHarvestDay] = useState<number>(72);

  const res = useMemo(
    () =>
      simulateMultiSensorAssimilation({
        cloudRate,
        cloudBiasSeverity,
        sarWeight,
        alphaMiscoverage,
        harvestDay,
      }),
    [cloudRate, cloudBiasSeverity, sarWeight, alphaMiscoverage, harvestDay],
  );

  // Quick interactive WCM sensitivity readout
  const wcmLow = waterCloudModelDb({ lai: 0.8, soilMoistureNorm: 0.45, incidenceAngleDeg: 38 });
  const wcmHigh = waterCloudModelDb({ lai: 4.5, soilMoistureNorm: 0.45, incidenceAngleDeg: 38 });

  const W = 580;
  const H = 260;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX = (day: number) => padL + ((day - 1) / 99) * plotW;
  const mapY = (lai: number) => padT + (1 - Math.max(0, Math.min(6.2, lai)) / 6.2) * plotH;

  const toLine = (pick: (d: (typeof res.daily)[number]) => number) =>
    res.daily.map((d) => `${mapX(d.day).toFixed(1)},${mapY(pick(d)).toFixed(1)}`).join(' ');

  const confBandPoints = [
    ...res.daily.map((d) => `${mapX(d.day).toFixed(1)},${mapY(d.conformalUpper).toFixed(1)}`),
    ...res.daily
      .slice()
      .reverse()
      .map((d) => `${mapX(d.day).toFixed(1)},${mapY(d.conformalLower).toFixed(1)}`),
  ].join(' ');

  const targetCoveragePct = Math.round((1 - alphaMiscoverage) * 100);

  return (
    <div
      data-testid="lab-obs-assim-uncertainty"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            آزمایشگاه ۷ — مشاهده چندحسگره (رادار WCM + اپتیک)، جذب مقاوم به ابر و عدم‌قطعیت کانفورمال
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            تلفیق مدل آب‌ابر Sentinel-1، EnKF مقاوم به ابر Student-t/Huber، کشف برداشت بدون تقویم و کنترل هشدار کاذب (فصل‌های ۱۱، ۱۴، ۱۶ و ۱۹)
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
          <span dir="ltr" className="inline-block">
            WCM S1: {wcmLow} dB → {wcmHigh} dB (LAI 0.8→4.5)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Main Plot Stage */}
        <div className="lg:col-span-8 p-5 border-b lg:border-b-0 lg:border-l border-slate-200 space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-[#EFF6FF]/70 px-3.5 py-2.5 text-xs text-slate-800">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1D4ED8]" />
            <span>
              دایره‌های خاکستری مشاهدات اپتیکی سالم و ضربدرهای قرمز پیکسل‌های آلوده به ابر/ریزگرد هستند که جا مانده‌اند. ببینید که EnKF گوسی عادی به پایین کشیده می‌شود، اما مدل مقاوم با کمک رادار WCM و درست‌نمای Huber/Student-t مسیر واقعی را نگه داشته و در روز برداشت ({harvestDay}) فوراً سقوط می‌کند.
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 bg-[#FCFDFE] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                بازسازی مسیر LAI در ۱۰۰ روز + بازه کانفورمال {targetCoveragePct}٪ + رویداد برداشت
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#0F172A]" />
                  <span>حقیقت پنهان</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#059669]" />
                  <span>جذب مقاوم + رادار</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block w-4 h-0.5 bg-[#DC2626]" />
                  <span>EnKF گوسی حساس به ابر</span>
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
              {[0, 1.5, 3.0, 4.5, 6.0].map((v) => {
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

              {[1, 25, 50, 75, 100].map((d) => (
                <text
                  key={d}
                  x={mapX(d)}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10"
                  direction="ltr"
                  unicodeBidi="bidi-override"
                  className="fill-slate-400 font-mono"
                >
                  d{d}
                </text>
              ))}

              {/* Harvest vertical marker */}
              <line
                x1={mapX(harvestDay)}
                y1={padT}
                x2={mapX(harvestDay)}
                y2={H - padB}
                stroke="#7C3AED"
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />

              {/* Conformal uncertainty band */}
              <polygon fill="#10B981" fillOpacity="0.14" points={confBandPoints} />

              {/* Gaussian EnKF (red dashed) & True (dark) & Robust (emerald) */}
              <polyline
                fill="none"
                stroke="#DC2626"
                strokeWidth="1.7"
                strokeDasharray="4 3"
                points={toLine((d) => d.enkfGaussianLai)}
              />
              <polyline fill="none" stroke="#0F172A" strokeWidth="2.2" points={toLine((d) => d.trueLai)} />
              <polyline fill="none" stroke="#059669" strokeWidth="2.3" points={toLine((d) => d.enkfRobustLai)} />

              {/* Optical satellite points */}
              {res.daily
                .filter((d) => d.opticalObsLai !== null)
                .map((d) => {
                  const cx = mapX(d.day);
                  const cy = mapY(d.opticalObsLai!);
                  if (d.isCloudContaminated) {
                    return (
                      <g key={d.day} stroke="#DC2626" strokeWidth="1.8">
                        <line x1={cx - 3.5} y1={cy - 3.5} x2={cx + 3.5} y2={cy + 3.5} />
                        <line x1={cx - 3.5} y1={cy + 3.5} x2={cx + 3.5} y2={cy - 3.5} />
                      </g>
                    );
                  }
                  return <circle key={d.day} cx={cx} cy={cy} r="3" fill="#475569" stroke="#FFFFFF" strokeWidth="1" />;
                })}
            </svg>
          </div>

          {/* 4-Card Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">خطای EnKF گوسی (حساس)</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-red-700 text-right">
                {res.gaussianRmse.toFixed(3)} LAI
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                مدل باز (Open-Loop): <span dir="ltr" className="font-mono">{res.openLoopRmse.toFixed(2)}</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">خطای جذب مقاوم + رادار</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-700 text-right">
                {res.robustRmse.toFixed(3)} LAI
              </div>
              <div className="text-[11px] text-emerald-700 mt-0.5 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>بهبود مقاوم</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">پوشش واقعی کانفورمال (PICP)</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-[#1D4ED8] text-right">
                {res.conformalCoveragePct}%
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                هدف: <span dir="ltr" className="font-mono">{targetCoveragePct}%</span> · عرض: <span dir="ltr" className="font-mono">{res.meanIntervalWidth.toFixed(2)}</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              <div className="text-[11px] text-slate-500">هشدار کاذب پیش از برداشت</div>
              <div dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 text-right">
                {res.falseAlarmCountConformal} vs {res.falseAlarmCountGaussian}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                مقاوم+رادار در برابر گوسی خام
              </div>
            </div>
          </div>
        </div>

        {/* Controls Deck */}
        <div className="lg:col-span-4 p-5 space-y-4 bg-[#F8FAFC]/60">
          <div className="text-xs font-bold text-slate-900">تنظیمات چندحسگره، ابر و کانفورمال</div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-cloud-rate" className="font-medium text-slate-700">
                نرخ ابر/گردوغبار پنهان جاافتاده
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                {Math.round(cloudRate * 100)}%
              </span>
            </div>
            <input
              id="slider-cloud-rate"
              type="range"
              min={0}
              max={0.65}
              step={0.05}
              value={cloudRate}
              onChange={(e) => setCloudRate(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-cloud-bias" className="font-medium text-slate-700">
                شدت افت کاذب ابر روی اپتیک
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                −{cloudBiasSeverity.toFixed(1)} LAI
              </span>
            </div>
            <input
              id="slider-cloud-bias"
              type="range"
              min={0.5}
              max={3.5}
              step={0.25}
              value={cloudBiasSeverity}
              onChange={(e) => setCloudBiasSeverity(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-sar-w" className="font-medium text-slate-700">
                وزن رادار Sentinel-1 (مدل آب‌ابر WCM)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                {sarWeight.toFixed(2)}
              </span>
            </div>
            <input
              id="slider-sar-w"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={sarWeight}
              onChange={(e) => setSarWeight(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-alpha" className="font-medium text-slate-700">
                سطح ناپوششی هدف کانفورمال (α)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                {alphaMiscoverage.toFixed(2)} (هدف {targetCoveragePct}%)
              </span>
            </div>
            <input
              id="slider-alpha"
              type="range"
              min={0.05}
              max={0.3}
              step={0.05}
              value={alphaMiscoverage}
              onChange={(e) => setAlphaMiscoverage(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-harvest-day" className="font-medium text-slate-700">
                روز واقعی برداشت (بدون تقویم ثابت)
              </label>
              <span dir="ltr" className="font-mono tabular-nums font-bold text-slate-900">
                Day {harvestDay}
              </span>
            </div>
            <input
              id="slider-harvest-day"
              type="range"
              min={50}
              max={88}
              step={2}
              value={harvestDay}
              onChange={(e) => setHarvestDay(Number(e.target.value))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
