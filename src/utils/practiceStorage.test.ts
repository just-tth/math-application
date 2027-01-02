import { beforeEach, describe, expect, it } from 'vitest';
import { THPT_EXAM, TSA_EXAM } from '../data/exams';
import type { Exam, PracticeHistoryMap } from '../types/exam';
import {
  PRACTICE_HISTORY_STORAGE_KEY,
  clearPracticeHistory,
  computePracticeStats,
  getPracticeStorageKey,
  loadPracticeHistory,
  recordPracticeAttempt,
} from './practiceStorage';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const mockStorage = new MemoryStorage();

describe('practiceStorage', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      configurable: true,
      writable: true,
    });
    mockStorage.clear();
  });

  it('loads empty map when storage is missing or corrupted', () => {
    expect(loadPracticeHistory()).toEqual({});

    mockStorage.setItem(PRACTICE_HISTORY_STORAGE_KEY, '{not-valid-json');
    expect(loadPracticeHistory()).toEqual({});

    mockStorage.setItem(PRACTICE_HISTORY_STORAGE_KEY, '["unexpected-array"]');
    expect(loadPracticeHistory()).toEqual({});
  });

  it('records attempts immutably, tracks bestScore vs lastScore, and persists', () => {
    let history: PracticeHistoryMap = {};

    history = recordPracticeAttempt(history, {
      examId: THPT_EXAM.meta.id,
      examType: 'thpt',
      earned: 8.25,
      max: 10,
      elapsedSeconds: 3200,
      answeredCount: 22,
      totalQuestions: 22,
      completedAt: '2026-05-01T10:00:00.000Z',
    });

    expect(history[THPT_EXAM.meta.id]).toEqual({
      attempts: 1,
      bestScore: 8.25,
      lastScore: 8.25,
      maxScore: 10,
      lastElapsedSeconds: 3200,
      lastCompletedAt: '2026-05-01T10:00:00.000Z',
    });

    // Second attempt with lower score keeps higher bestScore while updating lastScore
    const nextHistory = recordPracticeAttempt(history, {
      examId: THPT_EXAM.meta.id,
      examType: 'thpt',
      earned: 7.5,
      max: 10,
      elapsedSeconds: 2900,
      answeredCount: 20,
      totalQuestions: 22,
      completedAt: '2026-05-02T11:30:00.000Z',
    });

    expect(nextHistory[THPT_EXAM.meta.id]).toEqual({
      attempts: 2,
      bestScore: 8.25,
      lastScore: 7.5,
      maxScore: 10,
      lastElapsedSeconds: 2900,
      lastCompletedAt: '2026-05-02T11:30:00.000Z',
    });
    // Original object remained immutable
    expect(history[THPT_EXAM.meta.id].attempts).toBe(1);

    // Reload from localStorage matches exactly
    expect(loadPracticeHistory()).toEqual(nextHistory);

    clearPracticeHistory();
    expect(loadPracticeHistory()).toEqual({});
  });

  it('computes practice stats cleanly across THPT and TSA exam lists', () => {
    const secondThpt: Exam = {
      ...THPT_EXAM,
      meta: { ...THPT_EXAM.meta, id: 'thpt-2025-toan-0102' },
    };
    const allExams = [THPT_EXAM, secondThpt, TSA_EXAM];

    // Empty history -> null averages
    expect(computePracticeStats({}, allExams)).toEqual({
      completedThptCount: 0,
      totalThptCount: 2,
      completedTsaCount: 0,
      totalTsaCount: 1,
      avgThptScore: null,
      avgTsaScore: null,
      totalAttempts: 0,
    });

    let history: PracticeHistoryMap = {};
    history = recordPracticeAttempt(history, {
      examId: THPT_EXAM.meta.id,
      examType: 'thpt',
      earned: 8.5,
      max: 10,
      elapsedSeconds: 3000,
      answeredCount: 22,
      totalQuestions: 22,
      completedAt: '2026-05-01T10:00:00.000Z',
    });
    history = recordPracticeAttempt(history, {
      examId: secondThpt.meta.id,
      examType: 'thpt',
      earned: 9.0,
      max: 10,
      elapsedSeconds: 2800,
      answeredCount: 22,
      totalQuestions: 22,
      completedAt: '2026-05-02T10:00:00.000Z',
    });
    history = recordPracticeAttempt(history, {
      examId: TSA_EXAM.meta.id,
      examType: 'tsa',
      earned: 32,
      max: 40,
      elapsedSeconds: 2700,
      answeredCount: 40,
      totalQuestions: 40,
      completedAt: '2026-05-03T10:00:00.000Z',
    });
    history = recordPracticeAttempt(history, {
      examId: TSA_EXAM.meta.id,
      examType: 'tsa',
      earned: 36,
      max: 40,
      elapsedSeconds: 2500,
      answeredCount: 40,
      totalQuestions: 40,
      completedAt: '2026-05-04T10:00:00.000Z',
    });

    expect(computePracticeStats(history, allExams)).toEqual({
      completedThptCount: 2,
      totalThptCount: 2,
      completedTsaCount: 1,
      totalTsaCount: 1,
      avgThptScore: 8.75,
      avgTsaScore: 36,
      totalAttempts: 4,
    });
  });

  it('isolates practice history per scopeId while keeping zero-arg compatibility', () => {
    expect(getPracticeStorageKey()).toBe(PRACTICE_HISTORY_STORAGE_KEY);
    expect(getPracticeStorageKey('   ')).toBe(PRACTICE_HISTORY_STORAGE_KEY);
    expect(getPracticeStorageKey('guest')).toBe(
      `${PRACTICE_HISTORY_STORAGE_KEY}:guest`,
    );
    expect(getPracticeStorageKey('user:u1')).toBe(
      `${PRACTICE_HISTORY_STORAGE_KEY}:user:u1`,
    );

    const guestHistory = recordPracticeAttempt(
      {},
      {
        examId: THPT_EXAM.meta.id,
        examType: 'thpt',
        earned: 6.5,
        max: 10,
        elapsedSeconds: 1800,
        answeredCount: 15,
        totalQuestions: 22,
        completedAt: '2027-01-01T08:00:00.000Z',
      },
      'guest',
    );

    const u1History = recordPracticeAttempt(
      {},
      {
        examId: THPT_EXAM.meta.id,
        examType: 'thpt',
        earned: 9.25,
        max: 10,
        elapsedSeconds: 2100,
        answeredCount: 22,
        totalQuestions: 22,
        completedAt: '2027-01-01T09:00:00.000Z',
      },
      'user:u1',
    );

    expect(loadPracticeHistory('guest')).toEqual(guestHistory);
    expect(loadPracticeHistory('user:u1')).toEqual(u1History);
    expect(loadPracticeHistory('user:u2')).toEqual({});
    expect(loadPracticeHistory()).toEqual({});

    clearPracticeHistory('user:u1');
    expect(loadPracticeHistory('user:u1')).toEqual({});
    expect(loadPracticeHistory('guest')).toEqual(guestHistory);
  });
});
