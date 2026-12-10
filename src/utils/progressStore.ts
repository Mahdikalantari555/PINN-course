import { CourseProgress } from '../data/types';

const STORAGE_KEY = 'pinn_khuzestan_course_progress_v1';

export const DEFAULT_PROGRESS: CourseProgress = {
  completedChapterIds: [],
  quizAnswers: {},
  bookmarkedPaperIds: ['raissi-2019', 'agripinn-2026', 'hamzeh-2013-2016'],
  lastChapterId: 1,
};

export function loadProgress(): CourseProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    return {
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : DEFAULT_PROGRESS.completedChapterIds,
      quizAnswers:
        parsed.quizAnswers && typeof parsed.quizAnswers === 'object'
          ? parsed.quizAnswers
          : DEFAULT_PROGRESS.quizAnswers,
      bookmarkedPaperIds: Array.isArray(parsed.bookmarkedPaperIds)
        ? parsed.bookmarkedPaperIds
        : DEFAULT_PROGRESS.bookmarkedPaperIds,
      lastChapterId:
        typeof parsed.lastChapterId === 'number' && parsed.lastChapterId >= 1 && parsed.lastChapterId <= 22
          ? parsed.lastChapterId
          : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: CourseProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
