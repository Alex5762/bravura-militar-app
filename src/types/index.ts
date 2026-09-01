export type TargetExamId = 'ESA' | 'EsPCEx' | 'EEAr' | 'PM' | 'CBM';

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

export interface NavItem {
  title: string;
  href: string;
  badge?: string;
}
