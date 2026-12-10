import { useState } from 'react';
import { CHAPTERS } from '../data/chapters';
import { INTERACTIVE_EQUATIONS } from '../data/equations';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { ChapterTrack } from '../data/types';
import { InteractiveEquationCard } from './InteractiveEquationCard';
import { QuizSection } from './QuizSection';

interface FormulasAndDefenseViewProps {
  quizAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
}

type EquationFilter = 'all' | ChapterTrack;

const EQ_TRACK_FILTERS: { id: EquationFilter; label: string }[] = [
  { id: 'all', label: 'همه معادلات' },
  { id: 'pinn_core', label: 'مبانی و پاتولوژی PINN (فصول ۱–۴)' },
  { id: 'physics_obs', label: 'مدل‌های پایه، رشد و مشاهده (فصول ۸–۱۱)' },
  { id: 'dynamics_da', label: 'حل‌گر، زمان‌پیوسته، جذب داده و پرش (فصول ۱۲–۱۵)' },
  { id: 'ssl_uncertainty', label: 'ابر مقاوم، SSL، انکودر و کانفورمال (فصول ۱۶–۱۹)' },
  { id: 'khuzestan_thesis', label: 'پژوهش، خوزستان، مقیاس و ابزارها (فصول ۵–۷ و ۲۰–۲۲)' },
];

export function FormulasAndDefenseView({
  quizAnswers,
  onSelectAnswer,
}: FormulasAndDefenseViewProps) {
  const [subTab, setSubTab] = useState<'formulas' | 'defense'>('formulas');
  const [trackFilter, setTrackFilter] = useState<EquationFilter>('all');

  const visibleEquations =
    trackFilter === 'all'
      ? INTERACTIVE_EQUATIONS
      : INTERACTIVE_EQUATIONS.filter((eq) => {
          const ch = CHAPTERS.find((c) => c.id === eq.chapterId);
          return ch?.track === trackFilter;
        });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            مرجع کالبدشکافی فرمول‌ها و بانک آزمون آمادگی دفاع
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-7">
            تمامی {INTERACTIVE_EQUATIONS.length} معادله کلیدی دوره با نمادهای کلیک‌پذیر و همچنین مجموعه کامل {QUIZ_QUESTIONS.length} پرسش مفهومی-پژوهشی برای تمرین جلسه دفاع پایان‌نامه.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'formulas'}
            onClick={() => setSubTab('formulas')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'formulas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            کالبدشکاف فرمول‌ها ({INTERACTIVE_EQUATIONS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'defense'}
            onClick={() => setSubTab('defense')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'defense' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            آزمون جامع دفاع ({QUIZ_QUESTIONS.length})
          </button>
        </div>
      </div>

      {subTab === 'formulas' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {EQ_TRACK_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTrackFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  trackFilter === f.id
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div>
            {visibleEquations.map((eq) => (
              <InteractiveEquationCard key={eq.id} equation={eq} />
            ))}
          </div>
        </div>
      ) : (
        <QuizSection
          questions={QUIZ_QUESTIONS}
          answers={quizAnswers}
          onSelectAnswer={onSelectAnswer}
          heading="بانک جامع پرسش‌های مفهومی و آمادگی جلسه دفاع پایان‌نامه"
        />
      )}
    </div>
  );
}
