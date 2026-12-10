export type AppView = 'home' | 'chapter' | 'labs' | 'papers' | 'formulas';

export type LabId =
  | 'forward-pinn'
  | 'inverse-pinn'
  | 'failure-modes'
  | 'equifinality-trap'
  | 'khuzestan-sugarcane'
  | 'solvers-stiffness'
  | 'obs-assim-uncertainty';

export type ChapterTrack =
  | 'pinn_core'
  | 'physics_obs'
  | 'dynamics_da'
  | 'ssl_uncertainty'
  | 'khuzestan_thesis';

export interface EquationSymbol {
  id: string;
  symbolLatex: string;
  nameFa: string;
  intuition: string;
  mathRole: string;
  unitOrRange: string;
}

export interface InteractiveEquation {
  id: string;
  chapterId: number;
  titleFa: string;
  titleEn: string;
  sourceCitation: string;
  intuitionSummary: string;
  latex: string;
  symbols: EquationSymbol[];
}

export type PaperCategory =
  | 'foundational'
  | 'pathology'
  | 'agri_hybrid'
  | 'physics_obs'
  | 'dynamics_ssl'
  | 'khuzestan_hamzeh';

export interface PaperRecord {
  id: string;
  shortName: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  identifier: string;
  category: PaperCategory;
  originTag:
    | 'مرجع بنیادین PINN'
    | 'ریپوی PINN شما'
    | 'مطالعه استاد راهنما (دکتر حمزه)'
    | 'منطقه نیشکر خوزستان'
    | 'ریپوی thesis_research شما'
    | 'مرجع کلاسیک فیزیک و مشاهده'
    | 'مرجع مدرن ODE، جذب داده و SSL';
  paradigm: string;
  cropOrDomain: string;
  labelNeed: string;
  keyEquationLatex: string;
  summaryFa: string;
  keyNumbersFa: string;
  limitationFa: string;
  khuzestanRelevanceFa: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: number;
  questionFa: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
  defenseTipFa: string;
}

export interface ComparisonRow {
  criterion: string;
  cols: string[];
}

export interface ChapterSection {
  id: string;
  headingFa: string;
  intuitionBox?: {
    title: string;
    body: string;
  };
  paragraphs: string[];
  keyPoints?: string[];
  equationIds?: string[];
  comparisonTable?: {
    caption: string;
    headers: string[];
    rows: ComparisonRow[];
  };
}

export interface Chapter {
  id: number;
  slug: string;
  numberLabel: string;
  track?: ChapterTrack;
  titleFa: string;
  titleEn: string;
  readMinutes: number;
  subtitleFa: string;
  learningGoals: string[];
  khuzestanThread: {
    title: string;
    body: string;
    citations: string;
  };
  sections: ChapterSection[];
  labId?: LabId;
  labIntroFa?: string;
  pytorchSnippet?: {
    title: string;
    caption: string;
    code: string;
  };
  relatedPaperIds: string[];
  quizIds: string[];
}

export interface CourseProgress {
  completedChapterIds: number[];
  quizAnswers: Record<string, number>;
  bookmarkedPaperIds: string[];
  lastChapterId: number;
}
