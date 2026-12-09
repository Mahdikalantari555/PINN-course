/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView, CourseProgress, LabId } from './data/types';
import { loadProgress, saveProgress } from './utils/progressStore';
import { HomeView } from './components/HomeView';
import { ChapterView } from './components/ChapterView';
import { LabsHubView } from './components/LabsHubView';
import { PapersView } from './components/PapersView';
import { FormulasAndDefenseView } from './components/FormulasAndDefenseView';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'مسیر دوره' },
  { id: 'labs', label: 'آزمایشگاه‌ها' },
  { id: 'papers', label: 'مقالات و منابع' },
  { id: 'formulas', label: 'فرمول‌ها و آزمون' },
];

export default function App() {
  const [progress, setProgress] = useState<CourseProgress>(() => loadProgress());
  const [activeView, setActiveView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'chapter';
    return 'home';
  });
  const [activeChapterId, setActiveChapterId] = useState<number>(() => loadProgress().lastChapterId || 1);
  const [activeLab, setActiveLab] = useState<LabId>('forward-pinn');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleOpenChapter = (chapterId: number) => {
    setActiveChapterId(chapterId);
    setActiveView('chapter');
    setMobileMenuOpen(false);
    setProgress((prev) => ({ ...prev, lastChapterId: chapterId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (labId: LabId) => {
    setActiveLab(labId);
    setActiveView('labs');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChapterComplete = (chapterId: number) => {
    setProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chapterId);
      const next = exists
        ? prev.completedChapterIds.filter((id) => id !== chapterId)
        : [...prev.completedChapterIds, chapterId];
      return { ...prev, completedChapterIds: next };
    });
  };

  const handleAnswerQuiz = (questionId: string, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [questionId]: optionIndex,
      },
    }));
  };

  const handleToggleBookmark = (paperId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedPaperIds.includes(paperId);
      const next = exists
        ? prev.bookmarkedPaperIds.filter((id) => id !== paperId)
        : [...prev.bookmarkedPaperIds, paperId];
      return { ...prev, bookmarkedPaperIds: next };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            آکادمی تعاملی PINN
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="راهبری اصلی"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                activeView === item.id || (item.id === 'home' && activeView === 'chapter');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isCurrent
                      ? 'text-[#1D4ED8] border-[#1D4ED8] font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA action (+ mobile menu trigger on small screens) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenChapter(progress.lastChapterId || 1)}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ادامه یادگیری
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown nav */}
        {mobileMenuOpen && (
          <nav
            aria-label="منوی موبایل"
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`block w-full text-right rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer ${
                  activeView === item.id
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleOpenChapter(progress.lastChapterId || 1)}
              className="mt-2 block w-full text-center rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              ادامه یادگیری (فصل {progress.lastChapterId || 1})
            </button>
          </nav>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeView === 'home' && (
          <HomeView
            progress={progress}
            onOpenChapter={handleOpenChapter}
            onNavigate={handleNavigate}
            onOpenLab={handleOpenLab}
          />
        )}

        {activeView === 'chapter' && (
          <ChapterView
            chapterId={activeChapterId}
            progress={progress}
            onSelectChapter={handleOpenChapter}
            onToggleComplete={handleToggleChapterComplete}
            onAnswerQuiz={handleAnswerQuiz}
            onOpenPapers={() => handleNavigate('papers')}
          />
        )}

        {activeView === 'labs' && (
          <LabsHubView activeLab={activeLab} onSelectLab={setActiveLab} />
        )}

        {activeView === 'papers' && (
          <PapersView
            bookmarkedIds={progress.bookmarkedPaperIds}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {activeView === 'formulas' && (
          <FormulasAndDefenseView
            quizAnswers={progress.quizAnswers}
            onSelectAnswer={handleAnswerQuiz}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>دوره تعاملی شبکه‌های عصبی فیزیک‌مبنا (PINN) — مبانی علمی تا سنجش از دور نیشکر خوزستان</span>
          <span>منابع مستند: Raissi 2019 · Wang 2023 · AgriPINN 2026 · DMC-MTL 2026 · مطالعات دکتر سعید حمزه</span>
        </div>
      </footer>
    </div>
  );
}
