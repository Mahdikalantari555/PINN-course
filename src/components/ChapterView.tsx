import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Menu,
  X,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { INTERACTIVE_EQUATIONS } from '../data/equations';
import { PAPER_LIBRARY } from '../data/papers';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { ChapterTrack, CourseProgress, LabId } from '../data/types';
import { InteractiveEquationCard } from './InteractiveEquationCard';
import { QuizSection } from './QuizSection';
import { PinnTrainingLab } from './labs/PinnTrainingLab';
import { FailureModesLab } from './labs/FailureModesLab';
import { EquifinalityLab } from './labs/EquifinalityLab';
import { KhuzestanSugarcaneLab } from './labs/KhuzestanSugarcaneLab';
import { SolversAndAssimLab } from './labs/SolversAndAssimLab';
import { CloudAndConformalLab } from './labs/CloudAndConformalLab';
import khuzestanSensingImg from '../assets/images/khuzestan_sugarcane_sensing_1796834505357.jpg';

interface ChapterViewProps {
  chapterId: number;
  progress: CourseProgress;
  onSelectChapter: (chapterId: number) => void;
  onToggleComplete: (chapterId: number) => void;
  onAnswerQuiz: (questionId: string, optionIndex: number) => void;
  onOpenPapers: () => void;
}

const TRACK_LABELS: { id: ChapterTrack; title: string }[] = [
  { id: 'pinn_core', title: 'بخش ۱: مبانی و پاتولوژی PINN' },
  { id: 'physics_obs', title: 'بخش ۲: مدل‌های فیزیکی، رشد و مشاهده' },
  { id: 'dynamics_da', title: 'بخش ۳: حل‌گر، زمان‌پیوسته، جذب داده و پرش' },
  { id: 'ssl_uncertainty', title: 'بخش ۴: ابر مقاوم، SSL، انکودر و کانفورمال' },
  { id: 'khuzestan_thesis', title: 'بخش ۵: نیشکر خوزستان، پژوهش و ابزارها' },
];

function renderEmbeddedLab(labId: LabId) {
  switch (labId) {
    case 'forward-pinn':
      return <PinnTrainingLab mode="forward" />;
    case 'inverse-pinn':
      return <PinnTrainingLab mode="inverse" />;
    case 'failure-modes':
      return <FailureModesLab />;
    case 'equifinality-trap':
      return <EquifinalityLab />;
    case 'khuzestan-sugarcane':
      return <KhuzestanSugarcaneLab />;
    case 'solvers-stiffness':
      return <SolversAndAssimLab />;
    case 'obs-assim-uncertainty':
      return <CloudAndConformalLab />;
  }
}

export function ChapterView({
  chapterId,
  progress,
  onSelectChapter,
  onToggleComplete,
  onAnswerQuiz,
  onOpenPapers,
}: ChapterViewProps) {
  const [codeExpanded, setCodeExpanded] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [khuzImgFailed, setKhuzImgFailed] = useState(false);

  const chapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
  const isCompleted = progress.completedChapterIds.includes(chapter.id);
  const chapterQuizzes = QUIZ_QUESTIONS.filter((q) => chapter.quizIds.includes(q.id));
  const relatedPapers = PAPER_LIBRARY.filter((p) => chapter.relatedPaperIds.includes(p.id));

  const prevChapter = CHAPTERS.find((c) => c.id === chapter.id - 1);
  const nextChapter = CHAPTERS.find((c) => c.id === chapter.id + 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Mobile chapter switcher button */}
      <div className="lg:hidden flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="text-xs font-semibold text-slate-900 truncate">
          {chapter.numberLabel}: {chapter.titleFa}
        </div>
        <button
          type="button"
          onClick={() => setMobileTocOpen((v) => !v)}
          aria-expanded={mobileTocOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {mobileTocOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>فهرست فصول</span>
        </button>
      </div>

      {/* Chapter Sidebar (Right in RTL desktop) */}
      <aside
        aria-label="فهرست فصول دوره"
        className={`lg:col-span-3 lg:sticky lg:top-20 rounded-xl border border-slate-200 bg-white p-4 space-y-3 ${
          mobileTocOpen ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-900">فهرست {CHAPTERS.length} فصل دوره</span>
          <span className="text-[11px] tabular-nums text-slate-500">
            <span dir="ltr" className="font-mono inline-block">{progress.completedChapterIds.length}/{CHAPTERS.length}</span> تکمیل
          </span>
        </div>

        <nav className="space-y-3 lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto pl-1">
          {TRACK_LABELS.map((track) => {
            const trackChapters = CHAPTERS.filter((c) => c.track === track.id);
            if (trackChapters.length === 0) return null;
            return (
              <div key={track.id} className="space-y-1">
                <div className="px-2 pt-1 text-[11px] font-bold text-slate-500">{track.title}</div>
                {trackChapters.map((ch) => {
                  const active = ch.id === chapter.id;
                  const done = progress.completedChapterIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onSelectChapter(ch.id);
                        setCodeExpanded(false);
                        setMobileTocOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full text-right rounded-lg px-2.5 py-2 text-xs transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] text-[#1E3A8A] font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="leading-5">
                        <span className="font-mono text-[11px] opacity-75 ml-1.5">{ch.id}.</span>
                        {ch.titleFa}
                      </span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Lesson Reading & Lab Column */}
      <article className="lg:col-span-9 space-y-8 min-w-0">
        {/* Chapter Header */}
        <header className="space-y-4 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#1D4ED8]">{chapter.numberLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.readMinutes} دقیقه مطالعه</span>
              <span aria-hidden="true">·</span>
              <span className="font-latin">{chapter.titleEn}</span>
            </div>
            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'تکمیل‌شده' : 'علامت‌گذاری به‌عنوان خوانده‌شده'}</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-[1.35]">
            {chapter.titleFa}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-8 max-w-3xl">
            {chapter.subtitleFa}
          </p>

          {/* Learning Goals */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-bold text-slate-900 mb-2.5">اهداف یادگیری این فصل</div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700 leading-6">
              {chapter.learningGoals.map((goal, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-[#1D4ED8] font-bold shrink-0">{idx + 1}.</span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {/* Chapter 7 visual header for Khuzestan RoI */}
        {chapter.id === 7 && !khuzImgFailed && (
          <figure className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <img
              src={khuzestanSensingImg}
              alt="شماتیک علمی پایش چندحسگره نیشکر خوزستان و لایه‌های رطوبت و شوری خاک"
              referrerPolicy="no-referrer"
              onError={() => setKhuzImgFailed(true)}
              className="w-full max-h-[340px] object-cover"
            />
            <figcaption className="px-4 py-2.5 text-xs text-slate-500 border-t border-slate-100">
              شماتیک زیست‌فیزیکی محدوده هدف (کشت و صنعت امیرکبیر خوزستان): پیوند گذرهای ناهم‌زمان ماهواره‌ای (HLS L30/S30 و Sentinel-1) به رطوبت و شوری ناحیه ریشه ۰–۹۰ سانتی‌متری نیشکر.
            </figcaption>
          </figure>
        )}

        {/* Khuzestan Progressive Thread Box (clean all-around subtle border, no thick left bar) */}
        <section
          aria-label="پیوند با نیشکر خوزستان"
          className="rounded-xl border border-blue-200 bg-[#EFF6FF]/70 p-5 space-y-2"
        >
          <div className="text-xs font-bold text-[#1E3A8A]">{chapter.khuzestanThread.title}</div>
          <p className="text-sm text-slate-800 leading-8">{chapter.khuzestanThread.body}</p>
          <div className="text-xs text-slate-500 pt-1">
            <span>منابع: </span>
            <span dir="ltr" className="font-latin inline-block">{chapter.khuzestanThread.citations}</span>
          </div>
        </section>

        {/* Structured Lesson Sections */}
        <div className="space-y-10">
          {chapter.sections.map((sec) => (
            <section key={sec.id} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 leading-8">{sec.headingFa}</h2>

              {sec.intuitionBox && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-1.5">
                  <div className="text-xs font-bold text-emerald-900">{sec.intuitionBox.title}</div>
                  <p className="text-sm text-slate-800 leading-8">{sec.intuitionBox.body}</p>
                </div>
              )}

              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[15px] sm:text-base text-slate-700 leading-8">
                  {p}
                </p>
              ))}

              {sec.keyPoints && sec.keyPoints.length > 0 && (
                <ul className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700 leading-7">
                  {sec.keyPoints.map((kp, i) => (
                    <li key={i} className="pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                      {kp}
                    </li>
                  ))}
                </ul>
              )}

              {/* Embedded Interactive Equation Dissectors */}
              {sec.equationIds &&
                sec.equationIds.map((eqId) => {
                  const eq = INTERACTIVE_EQUATIONS.find((e) => e.id === eqId);
                  return eq ? <InteractiveEquationCard key={eq.id} equation={eq} /> : null;
                })}

              {/* Comparison Table */}
              {sec.comparisonTable && (
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-800">
                    {sec.comparisonTable.caption}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-50/70 text-slate-600 border-b border-slate-200">
                        <tr>
                          {sec.comparisonTable.headers.map((h) => (
                            <th key={h} className="py-3 px-4 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {sec.comparisonTable.rows.map((row) => (
                          <tr key={row.criterion} className="hover:bg-slate-50/60">
                            <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                              {row.criterion}
                            </td>
                            {row.cols.map((c, idx) => (
                              <td key={idx} className="py-3 px-4 leading-6">
                                {c}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Embedded Interactive Lab */}
        {chapter.labId && (
          <section aria-label="آزمایشگاه تعاملی فصل" className="space-y-3 pt-2">
            {chapter.labIntroFa && (
              <p className="text-sm text-slate-700 leading-7 bg-slate-100/80 rounded-lg px-4 py-3 border border-slate-200">
                <strong className="text-slate-900">راهنمای آزمایش: </strong>
                {chapter.labIntroFa}
              </p>
            )}
            {renderEmbeddedLab(chapter.labId)}
          </section>
        )}

        {/* Short Collapsible PyTorch Snippet (secondary per user preference) */}
        {chapter.pytorchSnippet && (
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setCodeExpanded((v) => !v)}
              aria-expanded={codeExpanded}
              className="w-full flex items-center justify-between px-5 py-3.5 text-right hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-900">
                <Code2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                <span>{chapter.pytorchSnippet.title}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 whitespace-nowrap">
                <span>{codeExpanded ? 'بستن کد' : 'مشاهده مثال کوتاه'}</span>
                {codeExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>
            {codeExpanded && (
              <div className="px-5 pb-5 border-t border-slate-100 space-y-2.5 pt-3">
                <p className="text-xs text-slate-600">{chapter.pytorchSnippet.caption}</p>
                <pre
                  dir="ltr"
                  className="font-code text-xs leading-6 bg-[#0F172A] text-slate-100 rounded-lg p-4 overflow-x-auto"
                >
                  <code>{chapter.pytorchSnippet.code}</code>
                </pre>
              </div>
            )}
          </section>
        )}

        {/* Related Papers Strip */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">مقالات و منابع مستند این فصل</h3>
            <button
              type="button"
              onClick={onOpenPapers}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>مشاهده ماتریس کامل مقالات</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedPapers.map((p) => (
              <div key={p.id} className="rounded-lg bg-[#F8FAFC] border border-slate-200/80 p-3 text-xs space-y-1">
                <div className="font-bold text-slate-900">{p.shortName}</div>
                <div className="text-slate-500">
                  {p.originTag} · <span className="font-latin">{p.identifier}</span>
                </div>
                <p className="text-slate-600 leading-5 line-clamp-2">{p.khuzestanRelevanceFa}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chapter Defense Quiz */}
        <QuizSection
          questions={chapterQuizzes}
          answers={progress.quizAnswers}
          onSelectAnswer={onAnswerQuiz}
          heading={`آزمونک مفهومی و آمادگی دفاع — ${chapter.numberLabel}`}
        />

        {/* Bottom Prev / Next Chapter Navigation */}
        <footer className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {prevChapter ? (
            <button
              type="button"
              onClick={() => {
                onSelectChapter(prevChapter.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>فصل قبلی: {prevChapter.titleFa}</span>
            </button>
          ) : (
            <div />
          )}

          {nextChapter ? (
            <button
              type="button"
              onClick={() => {
                if (!isCompleted) onToggleComplete(chapter.id);
                onSelectChapter(nextChapter.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              <span>تکمیل و رفتن به فصل بعدی ({nextChapter.numberLabel})</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!isCompleted) onToggleComplete(chapter.id);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'دوره با موفقیت تکمیل شد' : 'ثبت تکمیل فصل پایانی'}</span>
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}
