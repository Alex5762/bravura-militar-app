import {
  TafProfile,
  TafTest,
  TafCriterion,
  TafResult,
  TafTestSummary,
  TafDashboardViewModel,
} from "@/types/taf";
import {
  getLatestResult,
  getBestResult,
  getGap,
  isCriterionMet,
  getTrend,
  getEvolutionSeries,
} from "./domain";
import {
  getActiveTafProfile,
  getAllTafProfiles,
  getTafTests,
  getTafCriteria,
  getUserTafResults,
} from "./repository";

/**
 * Monta o View Model completo do Centro TAF a partir dos dados do banco e das regras de domínio.
 * Função pura e determinística.
 */
export function buildTafDashboardViewModel(
  profile: TafProfile | null,
  tests: TafTest[],
  criteria: TafCriterion[],
  results: TafResult[]
): TafDashboardViewModel {
  if (!profile) {
    return {
      profile: null,
      tests: [],
      totalTests: 0,
      criteriaMetCount: 0,
    };
  }

  const criteriaMap = new Map<string, TafCriterion>();
  for (const c of criteria) {
    criteriaMap.set(c.test_id, c);
  }

  const resultsByTest = new Map<string, TafResult[]>();
  for (const res of results) {
    const list = resultsByTest.get(res.test_id) || [];
    list.push(res);
    resultsByTest.set(res.test_id, list);
  }

  let criteriaMetCount = 0;

  const testSummaries: TafTestSummary[] = tests.map((test) => {
    const testResults = resultsByTest.get(test.id) || [];
    const criterion = criteriaMap.get(test.id) || null;

    const latest = getLatestResult(testResults);
    const best = getBestResult(testResults, test.direction);
    const gap = getGap(best, criterion, test.direction);
    const met = isCriterionMet(best, criterion, test.direction);

    if (met) {
      criteriaMetCount += 1;
    }

    // Penúltimo resultado para cálculo da tendência imediata
    let previous: TafResult | null = null;
    if (testResults.length >= 2) {
      const sortedDesc = [...testResults].sort((a, b) => {
        const timeA = new Date(a.recorded_at || a.created_at || 0).getTime();
        const timeB = new Date(b.recorded_at || b.created_at || 0).getTime();
        return timeB - timeA;
      });
      previous = sortedDesc[1] || null;
    }

    const trend = getTrend(previous, latest, test.direction);
    const evolutionSeries = getEvolutionSeries(testResults, criterion?.target_value);

    // Histórico ordenado do mais recente ao mais antigo
    const history = [...testResults].sort((a, b) => {
      const timeA = new Date(a.recorded_at || a.created_at || 0).getTime();
      const timeB = new Date(b.recorded_at || b.created_at || 0).getTime();
      return timeB - timeA;
    });

    return {
      test,
      target: criterion,
      latestResult: latest,
      bestResult: best,
      gap,
      criterionMet: met,
      trend,
      history,
      evolutionSeries,
    };
  });

  return {
    profile,
    tests: testSummaries,
    totalTests: tests.length,
    criteriaMetCount,
  };
}

/**
 * Orquestrador da aplicação que busca os dados do repositório e compõe o ViewModel.
 */
export async function loadTafDashboardData(
  userId: string,
  targetExam?: string,
  profileId?: string
): Promise<TafDashboardViewModel> {
  let profile: TafProfile | null = null;

  if (profileId) {
    const allProfiles = await getAllTafProfiles();
    profile = allProfiles.find((p) => p.id === profileId) || null;
  }

  if (!profile) {
    profile = await getActiveTafProfile(targetExam);
  }

  if (!profile) {
    return {
      profile: null,
      tests: [],
      totalTests: 0,
      criteriaMetCount: 0,
    };
  }

  const tests = await getTafTests(profile.id);
  const testIds = tests.map((t) => t.id);

  const [criteria, results] = await Promise.all([
    getTafCriteria(testIds),
    userId ? getUserTafResults(userId, testIds) : Promise.resolve([]),
  ]);

  return buildTafDashboardViewModel(profile, tests, criteria, results);
}
