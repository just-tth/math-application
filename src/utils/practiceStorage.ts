import type {
  Exam,
  PracticeAttemptRecord,
  PracticeExamHistoryEntry,
  PracticeHistoryMap,
} from '../types/exam';
import { roundScore } from './grading';

export const PRACTICE_HISTORY_STORAGE_KEY = 'mathexam-practice-history-v1';

export function getPracticeStorageKey(scopeId?: string): string {
  const normalized = scopeId?.trim();
  return normalized
    ? `${PRACTICE_HISTORY_STORAGE_KEY}:${normalized}`
    : PRACTICE_HISTORY_STORAGE_KEY;
}

export interface PracticeStats {
  completedThptCount: number;
  totalThptCount: number;
  completedTsaCount: number;
  totalTsaCount: number;
  avgThptScore: number | null;
  avgTsaScore: number | null;
  totalAttempts: number;
}

function getStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidHistoryEntry(value: unknown): value is PracticeExamHistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.attempts === 'number' &&
    Number.isFinite(entry.attempts) &&
    entry.attempts >= 0 &&
    typeof entry.bestScore === 'number' &&
    Number.isFinite(entry.bestScore) &&
    typeof entry.lastScore === 'number' &&
    Number.isFinite(entry.lastScore) &&
    typeof entry.maxScore === 'number' &&
    Number.isFinite(entry.maxScore) &&
    typeof entry.lastElapsedSeconds === 'number' &&
    Number.isFinite(entry.lastElapsedSeconds) &&
    typeof entry.lastCompletedAt === 'string'
  );
}

/**
 * Loads the persisted Practice Hub attempt history safely from localStorage.
 */
export function loadPracticeHistory(scopeId?: string): PracticeHistoryMap {
  const storage = getStorage();
  if (!storage) return {};

  try {
    const raw = storage.getItem(getPracticeStorageKey(scopeId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const sanitized: PracticeHistoryMap = {};
    for (const [examId, entry] of Object.entries(
      parsed as Record<string, unknown>,
    )) {
      if (examId && isValidHistoryEntry(entry)) {
        sanitized[examId] = {
          attempts: Math.floor(entry.attempts),
          bestScore: roundScore(entry.bestScore),
          lastScore: roundScore(entry.lastScore),
          maxScore: roundScore(entry.maxScore),
          lastElapsedSeconds: Math.max(0, Math.floor(entry.lastElapsedSeconds)),
          lastCompletedAt: entry.lastCompletedAt,
        };
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

/**
 * Saves the Practice Hub history map safely to localStorage.
 */
export function savePracticeHistory(
  history: PracticeHistoryMap,
  scopeId?: string,
): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(getPracticeStorageKey(scopeId), JSON.stringify(history));
  } catch {
    // Ignore quota or private-mode storage errors
  }
}

/**
 * Records a completed exam attempt immutably, persists to localStorage, and returns the updated map.
 */
export function recordPracticeAttempt(
  history: PracticeHistoryMap,
  attempt: PracticeAttemptRecord,
  scopeId?: string,
): PracticeHistoryMap {
  const prev = history[attempt.examId];
  const earned = roundScore(attempt.earned);
  const max = roundScore(attempt.max);

  const nextEntry: PracticeExamHistoryEntry = {
    attempts: (prev?.attempts ?? 0) + 1,
    bestScore: prev ? roundScore(Math.max(prev.bestScore, earned)) : earned,
    lastScore: earned,
    maxScore: max,
    lastElapsedSeconds: Math.max(0, Math.floor(attempt.elapsedSeconds)),
    lastCompletedAt: attempt.completedAt,
  };

  const next: PracticeHistoryMap = {
    ...history,
    [attempt.examId]: nextEntry,
  };

  savePracticeHistory(next, scopeId);
  return next;
}

/**
 * Clears all persisted Practice Hub history safely.
 */
export function clearPracticeHistory(scopeId?: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(getPracticeStorageKey(scopeId));
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Computes summary stats for the Practice Hub dashboard across all available exams.
 */
export function computePracticeStats(
  history: PracticeHistoryMap,
  allExams: Exam[],
): PracticeStats {
  let totalThptCount = 0;
  let completedThptCount = 0;
  let thptScoreSum = 0;

  let totalTsaCount = 0;
  let completedTsaCount = 0;
  let tsaScoreSum = 0;

  for (const exam of allExams) {
    const entry = history[exam.meta.id];
    const hasCompleted = Boolean(entry && entry.attempts > 0);

    if (exam.meta.examType === 'thpt') {
      totalThptCount += 1;
      if (hasCompleted && entry) {
        completedThptCount += 1;
        thptScoreSum += entry.bestScore;
      }
    } else {
      totalTsaCount += 1;
      if (hasCompleted && entry) {
        completedTsaCount += 1;
        tsaScoreSum += entry.bestScore;
      }
    }
  }

  let totalAttempts = 0;
  for (const entry of Object.values(history)) {
    totalAttempts += entry.attempts;
  }

  return {
    completedThptCount,
    totalThptCount,
    completedTsaCount,
    totalTsaCount,
    avgThptScore:
      completedThptCount > 0
        ? roundScore(thptScoreSum / completedThptCount)
        : null,
    avgTsaScore:
      completedTsaCount > 0
        ? roundScore(tsaScoreSum / completedTsaCount)
        : null,
    totalAttempts,
  };
}
