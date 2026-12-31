import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { SAMPLE_EXAM } from '../data/sampleExam';
import type { UserAnswers } from '../types/exam';
import {
  createEmptyAnswers,
  gradeExam,
  gradeQuestion,
  gradeTrueFalseCount,
  isQuestionAnswered,
  isQuestionComplete,
  isShortAnswerCorrect,
  normalizeShortAnswer,
  roundScore,
} from './grading';

function buildPerfectAnswers(): UserAnswers {
  const answers = createEmptyAnswers();
  for (const question of SAMPLE_EXAM.questions) {
    switch (question.type) {
      case 'mcq':
        answers.mcq[question.id] = question.correctOption;
        break;
      case 'true_false':
        answers.trueFalse[question.id] = {
          a: question.statements[0].correct,
          b: question.statements[1].correct,
          c: question.statements[2].correct,
          d: question.statements[3].correct,
        };
        break;
      case 'short_answer':
        answers.shortAnswer[question.id] = question.acceptedAnswers[0];
        break;
      case 'drag_drop':
        answers.dragDrop[question.id] = Object.fromEntries(
          question.slots.map((slot) => [slot.id, slot.correctChipId]),
        );
        break;
    }
  }
  return answers;
}

describe('SAMPLE_EXAM integrity', () => {
  it('totals exactly 10.00 points across 12 questions and 4 parts', () => {
    expect(SAMPLE_EXAM.questions).toHaveLength(12);
    expect(SAMPLE_EXAM.meta.totalPoints).toBe(10);

    const sumQuestionPoints = roundScore(
      SAMPLE_EXAM.questions.reduce((acc, q) => acc + q.points, 0),
    );
    expect(sumQuestionPoints).toBe(10);

    const sumPartMax = roundScore(
      SAMPLE_EXAM.parts.reduce((acc, p) => acc + p.maxPoints, 0),
    );
    expect(sumPartMax).toBe(10);
  });

  it('has valid question numbering 1..12 and valid chip references in drag-drop questions', () => {
    SAMPLE_EXAM.questions.forEach((question, index) => {
      expect(question.number).toBe(index + 1);
      if (question.type === 'drag_drop') {
        expect(question.slots).toHaveLength(4);
        expect(question.chips).toHaveLength(5);
        const chipIds = new Set(question.chips.map((chip) => chip.id));
        const usedCorrectIds = new Set<string>();
        for (const slot of question.slots) {
          expect(chipIds.has(slot.correctChipId)).toBe(true);
          usedCorrectIds.add(slot.correctChipId);
        }
        expect(usedCorrectIds.size).toBe(4);
      }
      if (question.type === 'true_false') {
        expect(question.statements).toHaveLength(4);
        const trueCount = question.statements.filter((s) => s.correct).length;
        expect(trueCount).toBeGreaterThan(0);
        expect(trueCount).toBeLessThan(4);
      }
    });
  });

  it('contains no accidentally unescaped control characters inside LaTeX strings', () => {
    const controlCharRegex = /[\t\f\r\b]/;
    for (const question of SAMPLE_EXAM.questions) {
      expect(controlCharRegex.test(question.prompt)).toBe(false);
      expect(controlCharRegex.test(question.explanation)).toBe(false);
      if (question.type === 'mcq') {
        for (const opt of question.options) {
          expect(controlCharRegex.test(opt.text)).toBe(false);
        }
      } else if (question.type === 'true_false') {
        for (const st of question.statements) {
          expect(controlCharRegex.test(st.text)).toBe(false);
        }
      } else if (question.type === 'drag_drop') {
        for (const chip of question.chips) {
          expect(controlCharRegex.test(chip.label)).toBe(false);
        }
        for (const slot of question.slots) {
          expect(controlCharRegex.test(slot.prompt)).toBe(false);
        }
      }
    }
  });

  it('parses every inline and display LaTeX expression cleanly with KaTeX', () => {
    const allTexts: string[] = [];
    for (const question of SAMPLE_EXAM.questions) {
      allTexts.push(question.prompt, question.explanation);
      if (question.type === 'mcq') {
        question.options.forEach((opt) => allTexts.push(opt.text));
      } else if (question.type === 'true_false') {
        question.statements.forEach((st) => allTexts.push(st.text));
      } else if (question.type === 'drag_drop') {
        question.chips.forEach((chip) => allTexts.push(chip.label));
        question.slots.forEach((slot) => {
          allTexts.push(slot.prompt);
          if (slot.afterText) allTexts.push(slot.afterText);
        });
      }
    }

    const mathRegex = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
    let formulaCount = 0;

    for (const text of allTexts) {
      for (const match of text.matchAll(mathRegex)) {
        const displayMode = match[1] !== undefined;
        const expr = (match[1] ?? match[2] ?? '').trim();
        formulaCount += 1;
        expect(() =>
          katex.renderToString(expr, {
            displayMode,
            throwOnError: true,
          }),
        ).not.toThrow();
      }
    }

    expect(formulaCount).toBeGreaterThan(40);
  });
});

describe('gradeTrueFalseCount (THPT 2025 rubric)', () => {
  it('maps 0, 1, 2, 3, 4 correct statements to exact THPT 2025 tiers', () => {
    expect(gradeTrueFalseCount(0)).toBe(0);
    expect(gradeTrueFalseCount(1)).toBe(0.1);
    expect(gradeTrueFalseCount(2)).toBe(0.25);
    expect(gradeTrueFalseCount(3)).toBe(0.5);
    expect(gradeTrueFalseCount(4)).toBe(1.0);
  });

  it('clamps out-of-range counts safely', () => {
    expect(gradeTrueFalseCount(-1)).toBe(0);
    expect(gradeTrueFalseCount(5)).toBe(1.0);
  });
});

describe('normalizeShortAnswer & isShortAnswerCorrect', () => {
  it('handles Vietnamese commas, dots, trailing zeros, whitespace, and Unicode minus', () => {
    expect(normalizeShortAnswer('2,5')).toBe('2.5');
    expect(normalizeShortAnswer('2.50')).toBe('2.5');
    expect(normalizeShortAnswer('  2 , 500  ')).toBe('2.5');
    expect(normalizeShortAnswer('+2,5')).toBe('2.5');
    expect(normalizeShortAnswer('−1,5')).toBe('-1.5');
    expect(normalizeShortAnswer('– 1.50')).toBe('-1.5');
    expect(normalizeShortAnswer('-0')).toBe('0');
    expect(normalizeShortAnswer('-0,00')).toBe('0');
    expect(normalizeShortAnswer('0,930')).toBe('0.93');
    expect(normalizeShortAnswer('.93')).toBe('0.93');
    expect(normalizeShortAnswer('   ')).toBe('');
  });

  it('accepts equivalent numeric inputs and rejects wrong or empty inputs', () => {
    expect(isShortAnswerCorrect('2,5', ['2.5'])).toBe(true);
    expect(isShortAnswerCorrect(' 2.50 ', ['2.5'])).toBe(true);
    expect(isShortAnswerCorrect('−1,50', ['-1.5'])).toBe(true);
    expect(isShortAnswerCorrect('0,93', ['0.93'])).toBe(true);
    expect(isShortAnswerCorrect('200.0', ['200'])).toBe(true);
    expect(isShortAnswerCorrect('2.51', ['2.5'])).toBe(false);
    expect(isShortAnswerCorrect('', ['2.5'])).toBe(false);
    expect(isShortAnswerCorrect('   ', ['2.5'])).toBe(false);
  });
});

describe('gradeQuestion — True/False tiers & status', () => {
  const q5 = SAMPLE_EXAM.questions.find((q) => q.id === 'q5')!;

  it('awards 0, 0.1, 0.25, 0.5, 1.0 points across 0..4 correct statements', () => {
    if (q5.type !== 'true_false') throw new Error('Expected true_false');
    const correctMap = Object.fromEntries(
      q5.statements.map((s) => [s.key, s.correct]),
    ) as Record<'a' | 'b' | 'c' | 'd', boolean>;

    const expectedScores = [0, 0.1, 0.25, 0.5, 1.0];
    const expectedStatuses = [
      'incorrect',
      'partial',
      'partial',
      'partial',
      'correct',
    ] as const;

    for (let correctCount = 0; correctCount <= 4; correctCount++) {
      const answers = createEmptyAnswers();
      answers.trueFalse[q5.id] = {
        a: correctCount >= 1 ? correctMap.a : !correctMap.a,
        b: correctCount >= 2 ? correctMap.b : !correctMap.b,
        c: correctCount >= 3 ? correctMap.c : !correctMap.c,
        d: correctCount >= 4 ? correctMap.d : !correctMap.d,
      };
      const result = gradeQuestion(q5, answers);
      expect(result.earned).toBe(expectedScores[correctCount]);
      expect(result.status).toBe(expectedStatuses[correctCount]);
      expect(result.correctSubCount).toBe(correctCount);
      expect(result.isAnswered).toBe(true);
      expect(result.isComplete).toBe(true);
    }
  });

  it('distinguishes answered vs complete for partially filled True/False questions', () => {
    if (q5.type !== 'true_false') throw new Error('Expected true_false');
    const answers = createEmptyAnswers();
    answers.trueFalse[q5.id] = {
      a: q5.statements[0].correct,
    };

    expect(isQuestionAnswered(q5, answers)).toBe(true);
    expect(isQuestionComplete(q5, answers)).toBe(false);

    const result = gradeQuestion(q5, answers);
    expect(result.earned).toBe(0.1);
    expect(result.status).toBe('partial');
  });
});

describe('gradeQuestion — Drag & Drop partial scoring (0..4 slots)', () => {
  const q11 = SAMPLE_EXAM.questions.find((q) => q.id === 'q11')!;

  it('awards 0, 0.25, 0.5, 0.75, 1.0 points across 0..4 correct slots', () => {
    if (q11.type !== 'drag_drop') throw new Error('Expected drag_drop');
    const distractorId = 'q11-c3';
    const expectedScores = [0, 0.25, 0.5, 0.75, 1.0];
    const expectedStatuses = [
      'incorrect',
      'partial',
      'partial',
      'partial',
      'correct',
    ] as const;

    for (let correctCount = 0; correctCount <= 4; correctCount++) {
      const answers = createEmptyAnswers();
      answers.dragDrop[q11.id] = {};
      q11.slots.forEach((slot, idx) => {
        answers.dragDrop[q11.id][slot.id] =
          idx < correctCount ? slot.correctChipId : distractorId;
      });
      const result = gradeQuestion(q11, answers);
      expect(result.earned).toBe(expectedScores[correctCount]);
      expect(result.status).toBe(expectedStatuses[correctCount]);
      expect(result.correctSubCount).toBe(correctCount);
      expect(result.isAnswered).toBe(true);
      expect(result.isComplete).toBe(true);
    }
  });

  it('tracks partial slot completion accurately', () => {
    if (q11.type !== 'drag_drop') throw new Error('Expected drag_drop');
    const answers = createEmptyAnswers();
    answers.dragDrop[q11.id] = {
      [q11.slots[0].id]: q11.slots[0].correctChipId,
      [q11.slots[1].id]: q11.slots[1].correctChipId,
    };

    expect(isQuestionAnswered(q11, answers)).toBe(true);
    expect(isQuestionComplete(q11, answers)).toBe(false);

    const result = gradeQuestion(q11, answers);
    expect(result.earned).toBe(0.5);
    expect(result.status).toBe('partial');
  });
});

describe('gradeExam — full exam scoring', () => {
  it('scores 0.00 with all unanswered when answers are empty', () => {
    const result = gradeExam(SAMPLE_EXAM, createEmptyAnswers());
    expect(result.totalEarned).toBe(0);
    expect(result.totalMax).toBe(10);
    expect(result.answeredCount).toBe(0);
    expect(result.totalQuestions).toBe(12);
    expect(result.partBreakdown).toHaveLength(4);

    for (const part of result.partBreakdown) {
      expect(part.earned).toBe(0);
      expect(part.unansweredCount).toBe(part.totalQuestions);
    }
  });

  it('scores exactly 10.00 with full part breakdown when all answers are correct', () => {
    const answers = buildPerfectAnswers();
    // Use Vietnamese comma formatting for decimal short answers to verify end-to-end normalization
    answers.shortAnswer.q8 = ' 2,50 ';
    answers.shortAnswer.q9 = '0,93';

    const result = gradeExam(SAMPLE_EXAM, answers);
    expect(result.totalEarned).toBe(10);
    expect(result.totalMax).toBe(10);
    expect(result.answeredCount).toBe(12);
    expect(result.totalQuestions).toBe(12);

    expect(result.partBreakdown.map((p) => [p.part, p.earned, p.max])).toEqual([
      [1, 2, 2],
      [2, 3, 3],
      [3, 3, 3],
      [4, 2, 2],
    ]);

    for (const q of SAMPLE_EXAM.questions) {
      expect(result.resultsByQuestionId[q.id].status).toBe('correct');
    }
  });

  it('computes mixed partial scores safely without floating-point drift', () => {
    const answers = createEmptyAnswers();
    // Part I: 1 correct (0.50)
    answers.mcq.q1 = 'B';
    answers.mcq.q2 = 'A'; // incorrect
    // Part II: q5 has 1 correct (0.10), q6 has 2 correct (0.25), q7 has 3 correct (0.50)
    answers.trueFalse.q5 = { a: true, b: true, c: false, d: true }; // only 'a' right -> 0.10
    answers.trueFalse.q6 = { a: true, b: true, c: true, d: false }; // 'a', 'c' right -> 0.25
    answers.trueFalse.q7 = { a: false, b: true, c: true, d: true }; // 'a', 'b', 'c' right -> 0.50
    // Part III: q8 right via comma (1.00)
    answers.shortAnswer.q8 = '2,5';
    // Part IV: q11 has 3/4 slots right (0.75)
    answers.dragDrop.q11 = {
      'q11-s1': 'q11-c4',
      'q11-s2': 'q11-c2',
      'q11-s3': 'q11-c1',
      'q11-s4': 'q11-c3', // wrong
    };

    const result = gradeExam(SAMPLE_EXAM, answers);
    // 0.50 + (0.10 + 0.25 + 0.50) + 1.00 + 0.75 = 3.10
    expect(result.totalEarned).toBe(3.1);
    expect(result.totalMax).toBe(10);
    expect(result.answeredCount).toBe(7);
    expect(result.partBreakdown[0].earned).toBe(0.5);
    expect(result.partBreakdown[1].earned).toBe(0.85);
    expect(result.partBreakdown[2].earned).toBe(1);
    expect(result.partBreakdown[3].earned).toBe(0.75);
  });
});
