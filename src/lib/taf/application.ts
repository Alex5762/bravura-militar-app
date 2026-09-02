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
  getTargetValue,
  getGap,
  isCriterionMet,
  getTrend,
  getEvolutionSeries,
} from "./domain";
import {
  getTafProfileById,
  findMatchingTafProfile,
  getTafTests,
  getTafCriteria,
  getUserTafResults,
  getAuthenticatedTafUserId,
} from "./repository";

/**
 * Monta o View Model do Centro TAF a partir dos dados do repositório e das regras puras de domínio.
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
    criteriaMap.set(c.taf_test_id, c);
  }

  const resultsByTest = new Map<string, TafResult[]>();
  for (const res of results) {
    const list = resultsByTest.get(res.taf_test_id) || [];
    list.push(res);
    resultsByTest.set(res.taf_test_id, list);
  }

  let criteriaMetCount = 0;

  const testSummaries: TafTestSummary[] = tests.map((test) => {
    const testResults = resultsByTest.get(test.id) || [];
    const criterion = criteriaMap.get(test.id) || null;
    const direction = criterion?.direction || (test.metric_type === "time" ? "maximum" : "minimum");

    const targetValue = getTargetValue(criterion);
    const latest = getLatestResult(testResults);
    const best = getBestResult(testResults, direction);
    const gap = getGap(best, criterion);
    const met = isCriterionMet(best, criterion);

    if (met === true) criteriaMetCount += 1;

    let previous: TafResult | null = null;
    if (testResults.length >= 2) {
      const sortedDesc = [...testResults].sort((a, b) => {
        const timeA = new Date(a.recorded_at || a.created_at || 0).getTime();
        const timeB = new Date(b.recorded_at || b.created_at || 0).getTime();
        return timeB - timeA;
      });
      previous = sortedDesc[1] || null;
    }

    const trend = getTrend(previous, latest, direction);
    const evolutionSeries = getEvolutionSeries(testResults, targetValue);
    const history = [...testResults].sort((a, b) => {
      const timeA = new Date(a.recorded_at || a.created_at || 0).getTime();
      const timeB = new Date(b.recorded_at || b.created_at || 0).getTime();
      return timeB - timeA;
    });

    return {
      test,
      target: criterion,
      targetValue,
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
 * Orquestra o dashboard. A autenticação é resolvida pelo Repository;
 * a UI não precisa fornecer um userId arbitrário.
 */
export async function loadTafDashboardData(
  targetExam?: string,
  profileId?: string
): Promise<TafDashboardViewModel> {
  let profile: TafProfile | null = null;

  if (profileId) {
    profile = await getTafProfileById(profileId);
  }

  if (!profile && targetExam) {
    profile = await findMatchingTafProfile(targetExam);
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
  const userId = await getAuthenticatedTafUserId();

  const [criteria, results] = await Promise.all([
    getTafCriteria(testIds),
    userId ? getUserTafResults(userId, testIds) : Promise.resolve([]),
  ]);

  return buildTafDashboardViewModel(profile, tests, criteria, results);
}
