import { LabId } from '../data/types';
import { PinnTrainingLab } from './labs/PinnTrainingLab';
import { FailureModesLab } from './labs/FailureModesLab';
import { EquifinalityLab } from './labs/EquifinalityLab';
import { KhuzestanSugarcaneLab } from './labs/KhuzestanSugarcaneLab';
import { SolversAndAssimLab } from './labs/SolversAndAssimLab';
import { CloudAndConformalLab } from './labs/CloudAndConformalLab';

interface LabsHubViewProps {
  activeLab: LabId;
  onSelectLab: (labId: LabId) => void;
}

const LAB_TABS: { id: LabId; label: string; subtitle: string }[] = [
  { id: 'forward-pinn', label: '۱. آموزش زنده PINN', subtitle: 'مشتق خودکار و تله ReLU' },
  { id: 'inverse-pinn', label: '۲. کشف پارامتر معکوس', subtitle: 'بازیابی μ/κ در حضور نویز' },
  { id: 'failure-modes', label: '۳. پاتولوژی‌های آموزش', subtitle: 'بایاس طیفی، NTK و علیت' },
  { id: 'equifinality-trap', label: '۴. هم‌ارزی (D1) و زیان E4', subtitle: 'تله‌های واقعی ریپوی PINN' },
  { id: 'khuzestan-sugarcane', label: '۵. نیشکر خوزستان', subtitle: 'PISSM، شوری حمزه و CWSI' },
  { id: 'solvers-stiffness', label: '۶. حل‌گرها و سختی ODE', subtitle: 'Euler/RK4/ضمنی و حافظه Adjoint' },
  { id: 'obs-assim-uncertainty', label: '۷. رادار، جذب مقاوم و کانفورمال', subtitle: 'WCM، ابر Student-t و CUSUM' },
];

export function LabsHubView({ activeLab, onSelectLab }: LabsHubViewProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          استودیو ۷ آزمایشگاه محاسباتی زنده PINN و پایش ماهواره‌ای
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-7">
          تمام شبیه‌سازها با موتور ریاضی واقعی درون مرورگر اجرا می‌شوند تا اثر تغییر هر پارامتر (وزن فیزیک، تابع فعال‌سازی، سختی حل‌گر ODE، مدل آب‌ابر رادار، ابر Student-t، کانفورمال و شوری خاک امیرکبیر) را بلافاصله مشاهده کنید.
        </p>
      </div>

      {/* Lab Switcher Bar */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
        role="tablist"
        aria-label="انتخاب آزمایشگاه زنده"
      >
        {LAB_TABS.map((lab) => {
          const isActive = lab.id === activeLab;
          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLab(lab.id)}
              className={`text-right rounded-xl border p-3.5 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-bold whitespace-nowrap truncate">{lab.label}</div>
              <div className={`text-[11px] mt-1 truncate ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                {lab.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Lab Stage */}
      <div>
        {activeLab === 'forward-pinn' && <PinnTrainingLab mode="forward" />}
        {activeLab === 'inverse-pinn' && <PinnTrainingLab mode="inverse" />}
        {activeLab === 'failure-modes' && <FailureModesLab />}
        {activeLab === 'equifinality-trap' && <EquifinalityLab />}
        {activeLab === 'khuzestan-sugarcane' && <KhuzestanSugarcaneLab />}
        {activeLab === 'solvers-stiffness' && <SolversAndAssimLab />}
        {activeLab === 'obs-assim-uncertainty' && <CloudAndConformalLab />}
      </div>
    </div>
  );
}
