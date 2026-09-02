export type TafTargetExam = 'ESA' | 'EsPCEx' | 'EEAr' | 'PM' | 'CBM' | 'GERAL' | string;
export type TafSex = 'masculino' | 'feminino' | 'unissex' | string;
export type TafMetricType = 'repetitions' | 'distance' | 'time';
export type TafUnit = 'repetitions' | 'meters' | 'seconds';
export type TafDirection = 'minimum' | 'maximum';
export type TafResultSource = 'manual' | 'watch' | 'external_app' | 'official_test';
export type TafTrend = 'improving' | 'declining' | 'stable' | 'unavailable';

export interface TafProfile {
  id: string;
  target_exam: string;
  edital: string;
  profile_name: string;
  sex?: string | null;
  category?: string | null;
  age_min?: number | null;
  age_max?: number | null;
  active: boolean;
  created_at?: string;
}

export interface TafTest {
  id: string;
  taf_profile_id: string;
  name: string;
  metric_type: TafMetricType;
  unit: TafUnit;
  attempts_allowed: number;
  time_limit_seconds?: number | null;
  sort_order: number;
  created_at?: string;
}

export interface TafCriterion {
  id: string;
  taf_test_id: string;
  minimum_value?: number | null;
  maximum_value?: number | null;
  direction: TafDirection;
  notes?: string | null;
  created_at?: string;
}

export interface TafResult {
  id: string;
  user_id: string;
  taf_test_id: string;
  attempt_number: number;
  value: number;
  recorded_at: string;
  source: TafResultSource;
  notes?: string | null;
  created_at?: string;
}

export interface TafEvolutionPoint {
  date: string;
  rawDate: string;
  timestamp: number;
  value: number;
  formattedValue: string;
  attemptNumber: number;
  source: TafResultSource;
  notes?: string | null;
  targetValue?: number;
}

export interface TafTestSummary {
  test: TafTest;
  target: TafCriterion | null;
  targetValue: number | null;
  latestResult: TafResult | null;
  bestResult: TafResult | null;
  gap: number | null;
  criterionMet: boolean | null;
  trend: TafTrend;
  history: TafResult[];
  evolutionSeries: TafEvolutionPoint[];
}

export interface TafDashboardViewModel {
  profile: TafProfile | null;
  tests: TafTestSummary[];
  totalTests: number;
  criteriaMetCount: number;
}

export interface CreateTafResultInput {
  tafTestId: string;
  value: number;
  recordedAt?: string;
  attemptNumber?: number;
  notes?: string;
}
