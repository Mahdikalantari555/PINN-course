import { CheckCircle2, XCircle } from 'lucide-react';
import { QuizQuestion } from '../data/types';

interface QuizSectionProps {
  questions: QuizQuestion[];
  answers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  heading?: string;
}

export function QuizSection({
  questions,
  answers,
  onSelectAnswer,
  heading = 'آزمونک مفهومی و آمادگی جلسه دفاع',
}: QuizSectionProps) {
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <section aria-label={heading} className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{heading}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            پاسخ دهید تا استدلال علمی کامل و نکته کلیدی جلسه دفاع برای هر پرسش باز شود
          </p>
        </div>
        <div className="text-xs tabular-nums text-slate-600">
          پاسخ داده‌شده: <span dir="ltr" className="font-mono inline-block">{answeredCount}/{questions.length}</span> · صحیح: <span dir="ltr" className="font-mono inline-block">{correctCount}/{questions.length}</span>
        </div>
      </div>

      <div className="mt-5 space-y-6">
        {questions.map((q, qIdx) => {
          const selected = answers[q.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div key={q.id} className="pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
              <p className="text-sm sm:text-base font-semibold text-slate-900 leading-7">
                {qIdx + 1}. {q.questionFa}
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isThisSelected = selected === oIdx;
                  const isThisCorrect = oIdx === q.correctIndex;
                  let style =
                    'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      style = 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium';
                    } else if (isThisSelected) {
                      style = 'bg-red-50 border-red-300 text-red-950';
                    } else {
                      style = 'bg-slate-50/60 border-slate-200/70 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => onSelectAnswer(q.id, oIdx)}
                      className={`w-full text-right rounded-lg border px-4 py-3 text-xs sm:text-sm leading-6 transition-colors flex items-start justify-between gap-3 cursor-pointer ${style}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="mt-3 rounded-lg bg-[#F8FAFC] border border-slate-200 p-4 text-xs sm:text-sm leading-7 space-y-2">
                  <div className={isCorrect ? 'font-semibold text-emerald-700' : 'font-semibold text-red-700'}>
                    {isCorrect ? 'پاسخ دقیق است.' : 'پاسخ نادرست بود — تحلیل علمی:'}
                  </div>
                  <p className="text-slate-700">{q.explanationFa}</p>
                  <p className="pt-2 border-t border-slate-200/70 text-slate-600">
                    <span className="font-semibold text-[#1D4ED8]">نکته جلسه دفاع: </span>
                    {q.defenseTipFa}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
