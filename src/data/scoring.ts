import { types } from './types';
import { NORMAL_TYPES, dimensionOrder, DIM_EXPLANATIONS } from './questions';

export type Level = 'L' | 'M' | 'H';

export interface ScoringResult {
  rawScores: Record<string, number>;
  levels: Record<string, Level>;
  ranked: RankedType[];
  bestNormal: RankedType;
  finalType: typeof types[string];
  modeKicker: string;
  badge: string;
  sub: string;
  special: boolean;
  secondaryType: RankedType | null;
}

export interface RankedType {
  code: string;
  pattern: string;
  distance: number;
  exact: number;
  similarity: number;
}

function sumToLevel(score: number): Level {
  if (score <= 3) return 'L';
  if (score === 4) return 'M';
  return 'H';
}

function levelNum(level: Level): number {
  return { L: 1, M: 2, H: 3 }[level];
}

function parsePattern(pattern: string): Level[] {
  return pattern.replace(/-/g, '').split('') as Level[];
}

export function computeResult(
  answers: Record<string, number>,
  drunkTriggered: boolean
): ScoringResult {
  const rawScores: Record<string, number> = {};
  const levels: Record<string, Level> = {};

  dimensionOrder.forEach((dim) => { rawScores[dim] = 0; });

  // Sum scores per dimension from regular questions
  Object.entries(answers).forEach(([qid, val]) => {
    // We need to look up which dimension this question belongs to
    // This is handled externally; here we just use the passed-in rawScores
    void qid; void val;
  });

  return { rawScores, levels } as unknown as ScoringResult;
}

export function computeResultFromDimScores(
  rawScores: Record<string, number>,
  drunkTriggered: boolean
): ScoringResult {
  const levels: Record<string, Level> = {};
  dimensionOrder.forEach((dim) => {
    levels[dim] = sumToLevel(rawScores[dim] ?? 0);
  });

  const userVector = dimensionOrder.map((dim) => levelNum(levels[dim]));

  const ranked: RankedType[] = NORMAL_TYPES.map((type) => {
    const vector = parsePattern(type.pattern).map(levelNum);
    let distance = 0;
    let exact = 0;
    for (let i = 0; i < vector.length; i++) {
      const diff = Math.abs(userVector[i] - vector[i]);
      distance += diff;
      if (diff === 0) exact++;
    }
    const similarity = Math.max(0, Math.round((1 - distance / 30) * 100));
    return { ...type, distance, exact, similarity };
  }).sort((a, b) => {
    if (a.distance !== b.distance) return a.distance - b.distance;
    if (b.exact !== a.exact) return b.exact - a.exact;
    return b.similarity - a.similarity;
  });

  const bestNormal = ranked[0];

  let finalType = types[bestNormal.code];
  let modeKicker = '你的主类型';
  let badge = `匹配度 ${bestNormal.similarity}% · 精准命中 ${bestNormal.exact}/15 维`;
  let sub = '维度命中度较高，当前结果可视为你的第一人格画像。';
  let special = false;
  let secondaryType: RankedType | null = null;

  if (drunkTriggered) {
    finalType = types['DRUNK'];
    secondaryType = bestNormal;
    modeKicker = '隐藏人格已激活';
    badge = '匹配度 100% · 酒精异常因子已接管';
    sub = '乙醇亲和性过强，系统已直接跳过常规人格审判。';
    special = true;
  } else if (bestNormal.similarity < 60) {
    finalType = types['HHHH'];
    modeKicker = '系统强制兜底';
    badge = `标准人格库最高匹配仅 ${bestNormal.similarity}%`;
    sub = '标准人格库对你的脑回路集体罢工了，于是系统把你强制分配给了 HHHH。';
    special = true;
  }

  return { rawScores, levels, ranked, bestNormal, finalType, modeKicker, badge, sub, special, secondaryType };
}

export { DIM_EXPLANATIONS, dimensionOrder };
