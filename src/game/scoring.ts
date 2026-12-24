import type { HoleDef, HoleScore } from './types';

const BEST_SCORE_STORAGE_KEY = 'timberline_links_best_round_v1';

export function createInitialScorecard(holes: HoleDef[]): HoleScore[] {
  return holes.map((h) => ({
    holeId: h.id,
    par: h.par,
    strokes: null,
  }));
}

export function getStrokeLabel(strokes: number, par: number): string {
  if (strokes === 1) return 'Tek Vuruşta!';
  const diff = strokes - par;
  if (diff <= -3) return 'Albatross!';
  if (diff === -2) return 'Eagle!';
  if (diff === -1) return 'Birdie!';
  if (diff === 0) return 'Par';
  if (diff === 1) return 'Bogey';
  if (diff === 2) return 'Double Bogey';
  if (diff === 3) return 'Triple Bogey';
  return `+${diff}`;
}

export function formatRelativePar(diff: number): string {
  if (diff === 0) return 'E';
  return diff > 0 ? `+${diff}` : `${diff}`;
}

export interface ScoreTotals {
  totalStrokes: number;
  totalParPlayed: number;
  totalCoursePar: number;
  relativePar: number;
  completedHoles: number;
  holesInOne: number;
  birdiesOrBetter: number;
}

export function computeScoreTotals(scores: HoleScore[]): ScoreTotals {
  let totalStrokes = 0;
  let totalParPlayed = 0;
  let totalCoursePar = 0;
  let completedHoles = 0;
  let holesInOne = 0;
  let birdiesOrBetter = 0;

  for (const entry of scores) {
    totalCoursePar += entry.par;
    if (entry.strokes !== null) {
      totalStrokes += entry.strokes;
      totalParPlayed += entry.par;
      completedHoles += 1;
      if (entry.strokes === 1) holesInOne += 1;
      if (entry.strokes < entry.par) birdiesOrBetter += 1;
    }
  }

  return {
    totalStrokes,
    totalParPlayed,
    totalCoursePar,
    relativePar: totalStrokes - totalParPlayed,
    completedHoles,
    holesInOne,
    birdiesOrBetter,
  };
}

export function isCelebratoryScore(strokes: number, par: number): boolean {
  return strokes === 1 || strokes < par;
}

export function loadBestRound(): number | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveBestRoundIfBetter(totalStrokes: number): number | null {
  const current = loadBestRound();
  const next = current === null || totalStrokes < current ? totalStrokes : current;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(next));
    }
  } catch {
    // Ignore storage errors (private browsing / quota).
  }
  return next;
}
