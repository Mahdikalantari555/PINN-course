import { useState } from 'react';
import { ArrowLeft, CheckCircle2, FlaskConical, BookOpen } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { PAPER_LIBRARY } from '../data/papers';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { AppView, ChapterTrack, CourseProgress, LabId } from '../data/types';
import heroPinnImg from '../assets/images/hero_pinn_synthesis_1796834497471.jpg';
import khuzestanSensingImg from '../assets/images/khuzestan_sugarcane_sensing_1796834505357.jpg';

interface HomeViewProps {
  progress: CourseProgress;
  onOpenChapter: (chapterId: number) => void;
  onNavigate: (view: AppView) => void;
  onOpenLab: (labId: LabId) => void;
}

const TRACK_FILTERS: { id: 'all' | ChapterTrack; label: string }[] = [
  { id: 'all', label: 'همه ۲۲ فصل' },
  { id: 'pinn_core', label: 'مبانی و پاتولوژی PINN' },
  { id: 'physics_obs', label: 'فیزیک پایه، رشد و مشاهده' },
  { id: 'dynamics_da', label: 'حل‌گر، زمان‌پیوسته و جذب داده' },
  { id: 'ssl_uncertainty', label: 'ابر مقاوم، SSL و عدم‌قطعیت' },
  { id: 'khuzestan_thesis', label: 'خوزستان، پژوهش و ابزارها' },
];

export function HomeView({ progress, onOpenChapter, onNavigate, onOpenLab }: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [khuzImgFailed, setKhuzImgFailed] = useState(false);
  const [activeTrack, setActiveTrack] = useState<'all' | ChapterTrack>('all');

  const completedCount = progress.completedChapterIds.length;
  const completionPct = Math.round((completedCount / CHAPTERS.length) * 100);
  const correctQuizCount = QUIZ_QUESTIONS.filter(
    (q) => progress.quizAnswers[q.id] === q.correctIndex,
  ).length;
  const visibleChapters =
    activeTrack === 'all' ? CHAPTERS : CHAPTERS.filter((ch) => ch.track === activeTrack);

  return (
    <div className="space-y-14">
      {/* Hero 2-Column Split (items-stretch for balanced desktop height) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
            <span>یادگیری ماشین علمی (SciML)</span>
            <span aria-hidden="true">·</span>
            <span>سنجش از دور کمی</span>
            <span aria-hidden="true">·</span>
            <span>نیشکر خوزستان (امیرکبیر)</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-900 leading-[1.3]">
            دوره تعاملی جامع شبکه‌های عصبی فیزیک‌مبنا (PINN)
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-8 max-w-xl">
            از شهود ساده و کالبدشکافی تک‌تک نمادهای ریاضی تا شبیه‌سازی زنده آموزش PINN، درمان بایاس طیفی و تله هم‌ارزی، و پیوند عمیق با مقالات <span className="font-latin">AgriPINN</span>، <span className="font-latin">DMC-MTL</span>، <span className="font-latin">DifferLand</span>، <span className="font-latin">PISSM</span> و مطالعات دکتر سعید حمزه در مزارع نیشکر خوزستان.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenChapter(progress.lastChapterId || 1)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{completedCount > 0 ? `ادامه از فصل ${progress.lastChapterId}` : 'شروع دوره از فصل اول'}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('labs')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FlaskConical className="w-4 h-4 text-[#1D4ED8]" />
              <span>ورود به ۷ آزمایشگاه زنده</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[260px] rounded-xl border border-slate-200 bg-white overflow-hidden">
            {!heroImgFailed ? (
              <img
                src={heroPinnImg}
                alt="تصویر علمی تلفیق شبکه عصبی با معادلات دیفرانسیل فیزیک و نقاط کالوکیشن"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-50 p-8 text-center">
                <div className="space-y-2">
                  <div className="text-sm font-bold text-slate-800">Physics-Informed Neural Networks</div>
                  <div className="text-xs font-mono text-slate-500">L(θ) = L_data + λ · L_PDE</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-width 4-column quantitative overview strip */}
      <section
        aria-label="شاخص‌های دوره و پیشرفت یادگیری"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">ساختار علمی دوره</div>
          <div className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
            {CHAPTERS.length} فصل
          </div>
          <div className="mt-1 text-xs text-slate-600">
            تکمیل‌شده: <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#1D4ED8] inline-block">{completionPct}%</span> ({completedCount} از {CHAPTERS.length})
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">آزمایشگاه‌های محاسباتی زنده</div>
          <div className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
            ۷ آزمایشگاه
          </div>
          <div className="mt-1 text-xs text-slate-600">PINN، سختی ODE، رادار WCM و نیشکر خوزستان</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">مقالات مستند و تحلیل‌شده</div>
          <div className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
            {PAPER_LIBRARY.length} مقاله
          </div>
          <div className="mt-1 text-xs text-slate-600">PINN · RTM · SSL · مطالعات دکتر حمزه</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">آزمون آمادگی جلسه دفاع</div>
          <div dir="ltr" className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 text-right">
            {correctQuizCount} / {QUIZ_QUESTIONS.length}
          </div>
          <div className="mt-1 text-xs text-slate-600">پرسش مفهومی و پژوهشی با پاسخ تشریحی</div>
        </div>
      </section>

      {/* 22-Chapter Roadmap with Track Filters */}
      <section aria-labelledby="roadmap-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="roadmap-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
              نقشه مسیر {CHAPTERS.length} فصل دوره (از شهود پایه و مدل‌های فیزیکی تا SSL و نیشکر خوزستان)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              هر فصل شامل شهود ساده، کالبدشکافی کلیک‌پذیر فرمول‌ها، جداول تطبیقی، پیوند خوزستان، مثال PyTorch و آزمون دفاع است.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="فیلتر مسیرهای آموزشی">
          {TRACK_FILTERS.map((tf) => (
            <button
              key={tf.id}
              type="button"
              role="tab"
              aria-selected={activeTrack === tf.id}
              onClick={() => setActiveTrack(tf.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                activeTrack === tf.id
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleChapters.map((ch) => {
            const isDone = progress.completedChapterIds.includes(ch.id);
            const chCorrect = ch.quizIds.filter(
              (qid) =>
                progress.quizAnswers[qid] ===
                QUIZ_QUESTIONS.find((q) => q.id === qid)?.correctIndex,
            ).length;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onOpenChapter(ch.id)}
                className="group text-right rounded-xl border border-slate-200 bg-white p-5 hover:border-[#1D4ED8]/60 hover:bg-[#FCFDFE] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[#1D4ED8]">{ch.numberLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ch.readMinutes} دقیقه مطالعه</span>
                      {ch.labId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">دارای آزمایشگاه زنده</span>
                        </>
                      )}
                    </div>
                    {isDone && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-label="تکمیل‌شده" />
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-colors leading-7">
                    {ch.titleFa}
                  </h3>
                  <p className="text-xs text-slate-600 leading-6 line-clamp-3">
                    {ch.subtitleFa}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="tabular-nums">
                    آزمون: <span dir="ltr" className="font-mono inline-block">{chCorrect}/{ch.quizIds.length}</span> · منابع: <span className="font-mono">{ch.relatedPaperIds.length}</span>
                  </span>
                  <span className="font-semibold text-[#1D4ED8] inline-flex items-center gap-1">
                    <span>مطالعه فصل</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dedicated Khuzestan Sugarcane & Dr. Hamzeh Spotlight */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="text-xs font-medium text-slate-500">
            تمرکز تخصصی محدوده پژوهش · واحد کشت و صنعت امیرکبیر خوزستان
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-9">
            تلفیق مطالعات دکتر سعید حمزه، داده‌های HLS و مدل فیزیک‌مبنای نیشکر
          </h2>
          <p className="text-sm text-slate-600 leading-7">
            در فصل ۶ و ۷ و آزمایشگاه‌های ۴ و ۵، مستقیماً وارد چالش‌های واقعی مزارع نیشکر خوزستان می‌شویم: تفکیک شوری ماندگار خاک (<span className="font-latin">Hamzeh 2013/2016</span>) از تنش آبی سریع و CWSI وابسته به راتون (<span className="font-latin">Veysi &amp; Hamzeh 2017</span>)، بازیابی هم‌زمان بیوفیزیکی (<span className="font-latin">Hajeb &amp; Hamzeh 2023</span>)، مهار تله هم‌ارزی <span className="font-mono">D1</span> و ناپدیدشدن زیان فیزیک <span className="font-mono">E4</span>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenLab('khuzestan-sugarcane')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>باز کردن شبیه‌ساز نیشکر خوزستان</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLab('equifinality-trap')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>آزمایشگاه تله هم‌ارزی (D1/E4)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('papers')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline px-2 py-2 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>ماتریس {PAPER_LIBRARY.length} مقاله</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 min-h-[240px] bg-slate-50 border-t lg:border-t-0 lg:border-r border-slate-200">
          {!khuzImgFailed ? (
            <img
              src={khuzestanSensingImg}
              alt="تصویر علمی پایش ماهواره‌ای مزارع نیشکر خوزستان و لایه‌های رطوبت و شوری ناحیه ریشه"
              referrerPolicy="no-referrer"
              onError={() => setKhuzImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-xs text-slate-500">
              نمای پایش چندحسگره مزارع نیشکر امیرکبیر خوزستان
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
