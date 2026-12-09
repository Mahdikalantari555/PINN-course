import { useState } from 'react';
import { INTERACTIVE_EQUATIONS } from '../data/equations';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { InteractiveEquationCard } from './InteractiveEquationCard';
import { QuizSection } from './QuizSection';

interface FormulasAndDefenseViewProps {
  quizAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
}

export function FormulasAndDefenseView({
  quizAnswers,
  onSelectAnswer,
}: FormulasAndDefenseViewProps) {
  const [subTab, setSubTab] = useState<'formulas' | 'defense'>('formulas');
  const [chapterFilter, setChapterFilter] = useState<number>(0);

  const visibleEquations =
    chapterFilter === 0
      ? INTERACTIVE_EQUATIONS
      : INTERACTIVE_EQUATIONS.filter((eq) => eq.chapterId === chapterFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            مرجع کالبدشکافی فرمول‌ها و بانک آزمون آمادگی دفاع
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-7">
            تمامی معادلات کلیدی دوره با نمادهای کلیک‌پذیر و همچنین مجموعه کامل {QUIZ_QUESTIONS.length} پرسش مفهومی-پژوهشی برای تمرین جلسه دفاع پایان‌نامه.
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
            {[
              { id: 0, label: 'همه فصول' },
              { id: 2, label: 'فصل ۲: مبانی PINN' },
              { id: 3, label: 'فصل ۳: معکوس' },
              { id: 4, label: 'فصل ۴: پاتولوژی و NTK' },
              { id: 5, label: 'فصل ۵: AgriPINN و FAO-56' },
              { id: 6, label: 'فصل ۶: CST و CUSUM' },
              { id: 7, label: 'فصل ۷: PISSM خوزستان' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setChapterFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  chapterFilter === f.id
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
