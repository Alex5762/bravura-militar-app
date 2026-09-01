export type TargetExamId = 'ESA' | 'EsPCEx' | 'EEAr' | 'PM' | 'CBM';

export type CourseCategory = 'forcas_armadas' | 'policiais' | 'bombeiros';

export type LessonType = 'video' | 'text' | 'pdf' | 'exercise';

export type QuestionSubject =
  | 'matematica'
  | 'portugues'
  | 'historia'
  | 'geografia'
  | 'ingles'
  | 'fisica'
  | 'quimica'
  | 'direito'
  | 'geral';

export type QuestionDifficulty = 'facil' | 'medio' | 'dificil';

export type ExamType = 'simulado' | 'treino_rapido' | 'prova_anterior' | 'recuperacao_erros';

export type ExamSessionStatus = 'in_progress' | 'completed' | 'abandoned';

export interface TargetExamInfo {
  id: TargetExamId;
  name: string;
  shortName: string;
  organization: string;
  badgeColor: string;
  description: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar_url?: string;
  role: 'student' | 'admin';
  target_exam?: TargetExamId;
  created_at?: string;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  price_cents: number;
  description?: string;
  is_active: boolean;
}

export interface Course {
  id: string;
  name: string;
  slug: string;
  category: CourseCategory;
  description: string | null;
  cover_image_url: string | null;
  target_exam: TargetExamId;
  total_lessons: number;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface Module {
  id: string;
  course_id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  slug: string;
  type: LessonType;
  video_url: string | null;
  content_html: string | null;
  pdf_url: string | null;
  duration_seconds: number;
  sort_order: number;
  is_free_preview: boolean;
  created_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  watch_seconds: number;
  notes: string | null;
  completed_at: string | null;
  last_accessed_at: string;
  created_at: string;
  updated_at: string;
}

export interface LessonWithProgress extends Lesson {
  progress?: UserProgress | null;
  is_completed?: boolean;
}

export interface ModuleWithLessons extends Module {
  lessons: LessonWithProgress[];
  completed_count?: number;
  total_count?: number;
}

export interface CourseWithProgress extends Course {
  modules?: ModuleWithLessons[];
  completed_lessons_count?: number;
  progress_percentage?: number;
  total_duration_seconds?: number;
}

export interface UserStats {
  user_id: string;
  total_questions_answered: number;
  total_correct: number;
  total_study_seconds: number;
  total_essays_evaluated: number;
  avg_essay_score: number;
  total_tokens_used?: number;
  subjects_breakdown: Record<string, { answered: number; correct: number }>;
  last_activity_at: string | null;
  updated_at: string;
}

// ==========================================
// TIPOS DO BLOCO 3: QUESTÕES & SIMULADOS
// ==========================================

export interface Question {
  id: string;
  target_exam: TargetExamId | 'GERAL';
  subject: QuestionSubject;
  topic: string;
  difficulty: QuestionDifficulty;
  statement: string;
  options: string[];
  correct_option_index: number;
  explanation: string;
  source_exam: string;
  recommended_seconds: number;
  created_at?: string;
}

/** Questão sanitizada para execução da prova (sem gabarito e sem explicação expostos) */
export interface ActiveExamQuestion {
  id: string;
  target_exam: TargetExamId | 'GERAL';
  subject: QuestionSubject;
  topic: string;
  difficulty: QuestionDifficulty;
  statement: string;
  options: string[];
  source_exam: string;
  recommended_seconds: number;
  selected_option?: number | null;
  is_marked_for_review?: boolean;
}

export interface ExamSession {
  id: string;
  user_id: string;
  exam_type: ExamType;
  target_exam: string;
  filters: {
    subjects?: QuestionSubject[];
    difficulty?: QuestionDifficulty;
    question_count?: number;
    is_recovery?: boolean;
    recoveryQuestionIds?: string[];
  };
  total_questions: number;
  question_ids?: string[];
  correct_count: number;
  time_limit_seconds: number;
  time_spent_seconds: number;
  score_percentage: number;
  status: ExamSessionStatus;
  started_at: string;
  finished_at?: string | null;
}

export interface ExamAnswer {
  id?: string;
  session_id: string;
  question_id: string;
  selected_option: number;
  is_correct: boolean;
  time_spent_seconds: number;
  answered_at?: string;
}

export interface QuestionWithAnswer extends Question {
  selected_option?: number | null;
  is_correct?: boolean;
  is_marked_for_review?: boolean;
}

export interface ErrorNotebookItem {
  id: string;
  user_id: string;
  question_id: string;
  times_wrong: number;
  last_wrong_at: string;
  resolved: boolean;
  resolved_at?: string | null;
  notes?: string | null;
  question?: Question;
}

// ==========================================
// TIPOS DO BLOCO 3: FLASHCARDS (SRS / ANKI)
// ==========================================

export interface FlashcardDeck {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  target_exam: TargetExamId | 'GERAL';
  subject: QuestionSubject;
  total_cards: number;
  created_at?: string;
}

export interface Flashcard {
  id: string;
  deck_id: string;
  front_text: string;
  back_text: string;
  explanation?: string | null;
  sort_order: number;
  created_at?: string;
}

export interface UserFlashcardProgress {
  id?: string;
  user_id: string;
  card_id: string;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  next_review_at: string;
  last_reviewed_at?: string | null;
}

export interface FlashcardWithProgress extends Flashcard {
  progress?: UserFlashcardProgress | null;
}

export interface NavItem {
  title: string;
  href: string;
  badge?: string;
}
