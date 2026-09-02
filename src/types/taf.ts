export type TafTargetExam = 'ESA' | 'EsPCEx' | 'EEAr' | 'PM' | 'CBM' | 'GERAL';
export type TafGender = 'masculino' | 'feminino' | 'unissex';
export type TafCategory = 'corrida' | 'flexao' | 'abdominal' | 'barra' | 'natacao' | 'salto' | 'outro';
export type TafMetricType = 'repetitions' | 'distance' | 'time';
export type TafUnit = 'repetitions' | 'meters' | 'seconds';
export type TafDirection = 'minimum' | 'maximum';
export type TafResultSource = 'manual' | 'official';
export type TafTrend = 'improving' | 'declining' | 'stable' | 'unavailable';

export interface TafProfile {
  id: string;
  target_exam: TafTargetExam;
  gender: TafGender;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface TafTest {
  id: string;
  profile_id: string;
  name: string;
  category: TafCategory;
  metric_type: TafMetricType;
  unit: TafUnit;
  direction: TafDirection;
  order_index: number;
  attempts_allowed: number;
  execution_instructions?: string | null;
  created_at?: string;
}

export interface TafCriterion {
  id: string;
  test_id: string;
  target_value: number;
  min_value?: number | null;
  description?: string | null;
  created_at?: string;
}

export interface TafResult {
  id: string;
  user_id: string;
  test_id: string;
  value: number;
  attempt_number: number;
  source: TafResultSource;
  notes?: string | null;
  recorded_at: string;
  created_at?: string;
}

export interface TafEvolutionPoint {
  date: string;
  rawDate: string;
  timestamp: number;
  value: number;
  formattedValue: string;
  attemptNumber: number;
  notes?: string | null;
  targetValue?: number;
}

export interface TafTestSummary {
  test: TafTest;
  target: TafCriterion | null;
  latestResult: TafResult | null;
  bestResult: TafResult | null;
  gap: number | null;
  criterionMet: boolean;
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
  testId: string;
  value: number;
  recordedAt?: string;
  attemptNumber?: number;
  notes?: string;
}
