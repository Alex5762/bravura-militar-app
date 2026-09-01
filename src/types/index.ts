export type TargetExamId = 'ESA' | 'EsPCEx' | 'EEAr' | 'PM' | 'CBM';

export type CourseCategory = 'forcas_armadas' | 'policiais' | 'bombeiros';

export type LessonType = 'video' | 'text' | 'pdf' | 'exercise';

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

export interface NavItem {
  title: string;
  href: string;
  badge?: string;
}
