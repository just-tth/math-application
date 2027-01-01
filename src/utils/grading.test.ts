import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { EXAMS_BY_TYPE, SAMPLE_FILES_BY_TYPE, THPT_EXAM, TSA_EXAM } from '../data/exams';
import type {
  Exam,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  UserAnswers,
} from '../types/exam';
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

function buildPerfectAnswers(exam: Exam): UserAnswers {
  const answers = createEmptyAnswers();
  for (const question of exam.questions) {
    switch (question.type) {
      case 'mcq':
        answers.mcq[question.id] = question.correctOption;
        break;
      case 'multi_select':
        answers.multiSelect[question.id] = [...question.correctOptions];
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

function collectAllExamTexts(exam: Exam): string[] {
  const texts: string[] = [];
  for (const question of exam.questions) {
    texts.push(question.prompt, question.explanation);
    if (question.type === 'mcq') {
      question.options.forEach((opt) => texts.push(opt.text));
    } else if (question.type === 'multi_select') {
      question.options.forEach((opt) => texts.push(opt.text));
    } else if (question.type === 'true_false') {
      question.statements.forEach((st) => texts.push(st.text));
    } else if (question.type === 'drag_drop') {
      question.chips.forEach((chip) => texts.push(chip.label));
      question.slots.forEach((slot) => {
        texts.push(slot.prompt);
        if (slot.afterText) texts.push(slot.afterText);
      });
    }
  }
  return texts;
}

function assertAllLatexValid(exam: Exam, minFormulas: number): void {
  const controlCharRegex = /[\t\f\r\b]/;
  const mathRegex = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let formulaCount = 0;

  for (const text of collectAllExamTexts(exam)) {
    expect(controlCharRegex.test(text)).toBe(false);
    expect(text.includes('**')).toBe(false);

    for (const match of text.matchAll(mathRegex)) {
      const displayMode = match[1] !== undefined;
      const expr = (match[1] ?? match[2] ?? '').trim();
      formulaCount += 1;
      expect(() =>
        katex.renderToString(expr, {
          displayMode,
          throwOnError: true,
          strict: 'error',
        }),
      ).not.toThrow();
    }
  }

  expect(formulaCount).toBeGreaterThanOrEqual(minFormulas);
}

describe('Exam Registry & Datasets integrity', () => {
  it('registers both THPT and TSA exams with matching sample file pairs', () => {
    expect(EXAMS_BY_TYPE.thpt).toBe(THPT_EXAM);
    expect(EXAMS_BY_TYPE.tsa).toBe(TSA_EXAM);
    expect(SAMPLE_FILES_BY_TYPE.thpt.examFile.isSample).toBe(true);
    expect(SAMPLE_FILES_BY_TYPE.thpt.answerKeyFile.isSample).toBe(true);
    expect(SAMPLE_FILES_BY_TYPE.tsa.examFile.isSample).toBe(true);
    expect(SAMPLE_FILES_BY_TYPE.tsa.answerKeyFile.isSample).toBe(true);
  });

  it('validates THPT_EXAM structure: 22 questions, 90 min locked, 10.00 pts, strictly 3 parts', () => {
    expect(THPT_EXAM.meta.examType).toBe('thpt');
    expect(THPT_EXAM.meta.scoringMode).toBe('thpt_2025');
    expect(THPT_EXAM.meta.durationMinutes).toBe(90);
    expect(THPT_EXAM.meta.timeLocked).toBe(true);
    expect(THPT_EXAM.meta.totalPoints).toBe(10);
    expect(THPT_EXAM.meta.officialQuestionCount).toBe(22);

    expect(THPT_EXAM.parts).toHaveLength(3);
    expect(THPT_EXAM.questions).toHaveLength(22);

    const sumPoints = roundScore(
      THPT_EXAM.questions.reduce((acc, q) => acc + q.points, 0),
    );
    expect(sumPoints).toBe(10);

    const sumPartMax = roundScore(
      THPT_EXAM.parts.reduce((acc, p) => acc + p.maxPoints, 0),
    );
    expect(sumPartMax).toBe(10);

    const types = new Set(THPT_EXAM.questions.map((q) => q.type));
    expect(types.has('mcq')).toBe(true);
    expect(types.has('true_false')).toBe(true);
    expect(types.has('short_answer')).toBe(true);
    expect(types.has('drag_drop')).toBe(false);
    expect(types.has('multi_select')).toBe(false);

    expect(THPT_EXAM.questions.filter((q) => q.type === 'mcq')).toHaveLength(12);
    expect(
      THPT_EXAM.questions.filter((q) => q.type === 'true_false'),
    ).toHaveLength(4);
    expect(
      THPT_EXAM.questions.filter((q) => q.type === 'short_answer'),
    ).toHaveLength(6);

    THPT_EXAM.questions.forEach((q, idx) => {
      expect(q.number).toBe(idx + 1);
      if (q.type === 'true_false') {
        expect(q.statements).toHaveLength(4);
        const trueCount = q.statements.filter((s) => s.correct).length;
        expect(trueCount).toBeGreaterThan(0);
        expect(trueCount).toBeLessThan(4);
      }
    });
  });

  it('validates TSA_EXAM structure: 20 questions, 60 min locked, 40.00 pts, all 5 TSA formats', () => {
    expect(TSA_EXAM.meta.examType).toBe('tsa');
    expect(TSA_EXAM.meta.scoringMode).toBe('tsa_all_or_nothing');
    expect(TSA_EXAM.meta.durationMinutes).toBe(60);
    expect(TSA_EXAM.meta.timeLocked).toBe(true);
    expect(TSA_EXAM.meta.totalPoints).toBe(40);
    expect(TSA_EXAM.meta.officialQuestionCount).toBe(40);

    expect(TSA_EXAM.questions).toHaveLength(20);

    const sumPoints = roundScore(
      TSA_EXAM.questions.reduce((acc, q) => acc + q.points, 0),
    );
    expect(sumPoints).toBe(40);

    expect(TSA_EXAM.questions.filter((q) => q.type === 'mcq')).toHaveLength(6);
    expect(
      TSA_EXAM.questions.filter((q) => q.type === 'multi_select'),
    ).toHaveLength(4);
    expect(
      TSA_EXAM.questions.filter((q) => q.type === 'true_false'),
    ).toHaveLength(3);
    expect(
      TSA_EXAM.questions.filter((q) => q.type === 'short_answer'),
    ).toHaveLength(4);
    expect(
      TSA_EXAM.questions.filter((q) => q.type === 'drag_drop'),
    ).toHaveLength(3);

    TSA_EXAM.questions.forEach((q, idx) => {
      expect(q.number).toBe(idx + 1);
      expect(q.points).toBe(2);

      if (q.type === 'multi_select') {
        expect(q.options.length).toBeGreaterThanOrEqual(4);
        expect(q.correctOptions.length).toBeGreaterThanOrEqual(2);
        const optionKeys = new Set(q.options.map((o) => o.key));
        for (const key of q.correctOptions) {
          expect(optionKeys.has(key)).toBe(true);
        }
      }

      if (q.type === 'drag_drop') {
        expect(q.slots).toHaveLength(4);
        expect(q.chips).toHaveLength(5);
        const chipIds = new Set(q.chips.map((c) => c.id));
        const usedCorrect = new Set<string>();
        for (const slot of q.slots) {
          expect(chipIds.has(slot.correctChipId)).toBe(true);
          usedCorrect.add(slot.correctChipId);
        }
        expect(usedCorrect.size).toBe(4);
      }

      if (q.type === 'true_false') {
        expect(q.statements).toHaveLength(4);
        const trueCount = q.statements.filter((s) => s.correct).length;
        expect(trueCount).toBeGreaterThan(0);
        expect(trueCount).toBeLessThan(4);
      }
    });
  });

  it('parses every inline and display LaTeX formula cleanly in THPT_EXAM with KaTeX throwOnError', () => {
    assertAllLatexValid(THPT_EXAM, 80);
  });

  it('parses every inline and display LaTeX formula cleanly in TSA_EXAM with KaTeX throwOnError', () => {
    assertAllLatexValid(TSA_EXAM, 80);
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
    expect(normalizeShortAnswer('12,50')).toBe('12.5');
    expect(normalizeShortAnswer('.93')).toBe('0.93');
    expect(normalizeShortAnswer('   ')).toBe('');
  });

  it('accepts equivalent numeric inputs and rejects wrong or empty inputs', () => {
    expect(isShortAnswerCorrect('2,5', ['2.5'])).toBe(true);
    expect(isShortAnswerCorrect(' 2.50 ', ['2.5'])).toBe(true);
    expect(isShortAnswerCorrect('−1,50', ['-1.5'])).toBe(true);
    expect(isShortAnswerCorrect('2,40', ['2.4'])).toBe(true);
    expect(isShortAnswerCorrect('200.0', ['200'])).toBe(true);
    expect(isShortAnswerCorrect('2.51', ['2.5'])).toBe(false);
    expect(isShortAnswerCorrect('', ['2.5'])).toBe(false);
  });
});

describe('THPT 2025 scoring mode (thpt_2025)', () => {
  const tfQuestion = THPT_EXAM.questions.find((q) => q.id === 'thpt-q13')!;

  it('awards 0, 0.1, 0.25, 0.5, 1.0 points across 0..4 correct statements', () => {
    if (tfQuestion.type !== 'true_false') throw new Error('Expected true_false');
    const correctMap = Object.fromEntries(
      tfQuestion.statements.map((s) => [s.key, s.correct]),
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
      answers.trueFalse[tfQuestion.id] = {
        a: correctCount >= 1 ? correctMap.a : !correctMap.a,
        b: correctCount >= 2 ? correctMap.b : !correctMap.b,
        c: correctCount >= 3 ? correctMap.c : !correctMap.c,
        d: correctCount >= 4 ? correctMap.d : !correctMap.d,
      };
      const result = gradeQuestion(tfQuestion, answers, 'thpt_2025');
      expect(result.earned).toBe(expectedScores[correctCount]);
      expect(result.status).toBe(expectedStatuses[correctCount]);
      expect(result.correctSubCount).toBe(correctCount);
    }
  });

  it('grades full THPT_EXAM accurately for empty, perfect, and mixed answers', () => {
    const emptyRes = gradeExam(THPT_EXAM, createEmptyAnswers());
    expect(emptyRes.totalEarned).toBe(0);
    expect(emptyRes.totalMax).toBe(10);
    expect(emptyRes.answeredCount).toBe(0);
    expect(emptyRes.partBreakdown).toHaveLength(3);
    expect(emptyRes.typeBreakdown).toHaveLength(3);

    const perfect = buildPerfectAnswers(THPT_EXAM);
    perfect.shortAnswer['thpt-q17'] = ' 2,50 ';
    perfect.shortAnswer['thpt-q20'] = '−1,5';
    perfect.shortAnswer['thpt-q21'] = '2,4';

    const perfectRes = gradeExam(THPT_EXAM, perfect);
    expect(perfectRes.totalEarned).toBe(10);
    expect(perfectRes.totalMax).toBe(10);
    expect(perfectRes.answeredCount).toBe(22);
    expect(perfectRes.partBreakdown.map((p) => [p.part, p.earned, p.max])).toEqual([
      [1, 3, 3],
      [2, 4, 4],
      [3, 3, 3],
    ]);
  });
});

describe('TSA All-or-Nothing scoring mode (tsa_all_or_nothing)', () => {
  const multiQ = TSA_EXAM.questions.find((q) => q.id === 'tsa-q3')!;
  const tfQ = TSA_EXAM.questions.find((q) => q.id === 'tsa-q4')!;
  const ddQ = TSA_EXAM.questions.find((q) => q.id === 'tsa-q5')!;

  it('grades multi_select strictly all-or-nothing (missing or extra option -> 0 pts)', () => {
    if (multiQ.type !== 'multi_select') throw new Error('Expected multi_select');
    // Unanswered
    const emptyRes = gradeQuestion(multiQ, createEmptyAnswers(), 'tsa_all_or_nothing');
    expect(emptyRes.status).toBe('unanswered');
    expect(emptyRes.earned).toBe(0);
    expect(isQuestionAnswered(multiQ, createEmptyAnswers())).toBe(false);

    // Exact match (order independent): correctOptions = ['A', 'B', 'D']
    const exactAns = createEmptyAnswers();
    exactAns.multiSelect[multiQ.id] = ['D', 'A', 'B'];
    const exactRes = gradeQuestion(multiQ, exactAns, 'tsa_all_or_nothing');
    expect(exactRes.status).toBe('correct');
    expect(exactRes.earned).toBe(2);
    expect(exactRes.correctSubCount).toBe(3);
    expect(exactRes.totalSubCount).toBe(3);
    expect(isQuestionAnswered(multiQ, exactAns)).toBe(true);
    expect(isQuestionComplete(multiQ, exactAns)).toBe(true);

    // Missing one correct option -> 0 pts, still reports correctSubCount
    const missingAns = createEmptyAnswers();
    missingAns.multiSelect[multiQ.id] = ['A', 'B'];
    const missingRes = gradeQuestion(multiQ, missingAns, 'tsa_all_or_nothing');
    expect(missingRes.status).toBe('incorrect');
    expect(missingRes.earned).toBe(0);
    expect(missingRes.correctSubCount).toBe(2);
    expect(missingRes.totalSubCount).toBe(3);
    expect(missingRes.multiSelectResults?.D).toEqual({
      selected: false,
      isCorrectOption: true,
    });

    // Extra wrong option -> 0 pts
    const extraAns = createEmptyAnswers();
    extraAns.multiSelect[multiQ.id] = ['A', 'B', 'C', 'D'];
    const extraRes = gradeQuestion(multiQ, extraAns, 'tsa_all_or_nothing');
    expect(extraRes.status).toBe('incorrect');
    expect(extraRes.earned).toBe(0);
    expect(extraRes.multiSelectResults?.C).toEqual({
      selected: true,
      isCorrectOption: false,
    });
  });

  it('grades true_false all-or-nothing under TSA (3/4 right -> 0 pts, 4/4 right -> 2.00 pts)', () => {
    if (tfQ.type !== 'true_false') throw new Error('Expected true_false');
    // 3/4 right
    const partialAns = createEmptyAnswers();
    partialAns.trueFalse[tfQ.id] = {
      a: tfQ.statements[0].correct,
      b: tfQ.statements[1].correct,
      c: tfQ.statements[2].correct,
      d: !tfQ.statements[3].correct,
    };
    const partialRes = gradeQuestion(tfQ, partialAns, 'tsa_all_or_nothing');
    expect(partialRes.earned).toBe(0);
    expect(partialRes.status).toBe('incorrect');
    expect(partialRes.correctSubCount).toBe(3);
    expect(partialRes.totalSubCount).toBe(4);

    // 4/4 right
    const fullAns = createEmptyAnswers();
    fullAns.trueFalse[tfQ.id] = {
      a: tfQ.statements[0].correct,
      b: tfQ.statements[1].correct,
      c: tfQ.statements[2].correct,
      d: tfQ.statements[3].correct,
    };
    const fullRes = gradeQuestion(tfQ, fullAns, 'tsa_all_or_nothing');
    expect(fullRes.earned).toBe(2);
    expect(fullRes.status).toBe('correct');
    expect(fullRes.correctSubCount).toBe(4);
  });

  it('grades drag_drop all-or-nothing under TSA vs proportional under thpt_2025', () => {
    if (ddQ.type !== 'drag_drop') throw new Error('Expected drag_drop');
    const partialAns = createEmptyAnswers();
    partialAns.dragDrop[ddQ.id] = {
      [ddQ.slots[0].id]: ddQ.slots[0].correctChipId,
      [ddQ.slots[1].id]: ddQ.slots[1].correctChipId,
      [ddQ.slots[2].id]: ddQ.slots[2].correctChipId,
      [ddQ.slots[3].id]: 'tsa-q5-c3', // distractor
    };

    // TSA All-or-Nothing -> 0 pts
    const tsaRes = gradeQuestion(ddQ, partialAns, 'tsa_all_or_nothing');
    expect(tsaRes.earned).toBe(0);
    expect(tsaRes.status).toBe('incorrect');
    expect(tsaRes.correctSubCount).toBe(3);
    expect(tsaRes.totalSubCount).toBe(4);

    // THPT proportional mode -> 3/4 * 2 = 1.50 pts
    const propRes = gradeQuestion(ddQ, partialAns, 'thpt_2025');
    expect(propRes.earned).toBe(1.5);
    expect(propRes.status).toBe('partial');

    // All 4 correct under TSA -> 2.00 pts
    const fullAns = createEmptyAnswers();
    fullAns.dragDrop[ddQ.id] = Object.fromEntries(
      ddQ.slots.map((slot) => [slot.id, slot.correctChipId]),
    );
    const fullTsaRes = gradeQuestion(ddQ, fullAns, 'tsa_all_or_nothing');
    expect(fullTsaRes.earned).toBe(2);
    expect(fullTsaRes.status).toBe('correct');
  });

  it('grades full TSA_EXAM with 40.00 max and 5-type breakdown', () => {
    const perfect = buildPerfectAnswers(TSA_EXAM);
    perfect.shortAnswer['tsa-q18'] = '12,50';

    const res = gradeExam(TSA_EXAM, perfect);
    expect(res.scoringMode).toBe('tsa_all_or_nothing');
    expect(res.totalEarned).toBe(40);
    expect(res.totalMax).toBe(40);
    expect(res.answeredCount).toBe(20);
    expect(res.typeBreakdown).toHaveLength(5);
    expect(res.typeBreakdown.map((t) => [t.type, t.earned, t.max])).toEqual([
      ['mcq', 12, 12],
      ['multi_select', 8, 8],
      ['true_false', 6, 6],
      ['short_answer', 8, 8],
      ['drag_drop', 6, 6],
    ]);
  });
});

describe('Multi-blank ShortAnswer & flexible 2/3/4-statement TSA True/False', () => {
  const multiBlankQ: ShortAnswerQuestion = {
    id: 'tsa-mb-1',
    number: 4,
    part: 1,
    type: 'short_answer',
    points: 1,
    prompt: 'Tìm (1) giá trị lớn nhất và (2) giá trị nhỏ nhất.',
    acceptedAnswers: [],
    blanks: [
      {
        id: '1',
        label: '(1) Giá trị lớn nhất',
        acceptedAnswers: ['2.5'],
        displayAnswer: '2,5',
      },
      {
        id: '2',
        label: '(2) Giá trị nhỏ nhất',
        acceptedAnswers: ['-1.5'],
        displayAnswer: '-1,5',
      },
    ],
    explanation: 'Giải thích mẫu.',
  };

  it('tracks answered vs complete and normalizes comma/dot/Unicode minus across multi-blanks', () => {
    const empty = createEmptyAnswers();
    expect(isQuestionAnswered(multiBlankQ, empty)).toBe(false);
    expect(isQuestionComplete(multiBlankQ, empty)).toBe(false);

    const emptyRes = gradeQuestion(multiBlankQ, empty, 'tsa_all_or_nothing');
    expect(emptyRes.status).toBe('unanswered');
    expect(emptyRes.earned).toBe(0);
    expect(emptyRes.correctSubCount).toBe(0);
    expect(emptyRes.totalSubCount).toBe(2);

    // Partial: only blank (1) filled correctly
    const partial = createEmptyAnswers();
    partial.shortAnswerBlanks[multiBlankQ.id] = { '1': ' 2,50 ' };
    expect(isQuestionAnswered(multiBlankQ, partial)).toBe(true);
    expect(isQuestionComplete(multiBlankQ, partial)).toBe(false);

    const tsaPartialRes = gradeQuestion(
      multiBlankQ,
      partial,
      'tsa_all_or_nothing',
    );
    expect(tsaPartialRes.earned).toBe(0);
    expect(tsaPartialRes.status).toBe('incorrect');
    expect(tsaPartialRes.correctSubCount).toBe(1);
    expect(tsaPartialRes.totalSubCount).toBe(2);
    expect(tsaPartialRes.blankResults?.['1']?.isCorrect).toBe(true);
    expect(tsaPartialRes.blankResults?.['2']?.isCorrect).toBe(false);

    // Proportional under thpt_2025
    const thptPartialRes = gradeQuestion(multiBlankQ, partial, 'thpt_2025');
    expect(thptPartialRes.earned).toBe(0.5);
    expect(thptPartialRes.status).toBe('partial');

    // Both blanks right with comma + Unicode minus
    const full = createEmptyAnswers();
    full.shortAnswerBlanks[multiBlankQ.id] = {
      '1': '2,5',
      '2': '−1,50',
    };
    expect(isQuestionComplete(multiBlankQ, full)).toBe(true);
    const fullRes = gradeQuestion(multiBlankQ, full, 'tsa_all_or_nothing');
    expect(fullRes.earned).toBe(1);
    expect(fullRes.status).toBe('correct');
    expect(fullRes.correctSubCount).toBe(2);
    expect(fullRes.blankResults?.['1']?.isCorrect).toBe(true);
    expect(fullRes.blankResults?.['2']?.isCorrect).toBe(true);
  });

  it('grades 2-statement, 3-statement, and 4-statement numbered TSA True/False strictly All-or-Nothing', () => {
    const makeNumberedTf = (count: 2 | 3 | 4): TrueFalseQuestion => {
      const keys = (['1', '2', '3', '4'] as const).slice(0, count);
      return {
        id: `tsa-tf-${count}`,
        number: 10 + count,
        part: 1,
        type: 'true_false',
        labelStyle: 'number',
        points: 1,
        prompt: `Câu Đúng/Sai gồm ${count} phát biểu.`,
        statements: keys.map((key, idx) => ({
          key,
          text: `Phát biểu (${key})`,
          correct: idx % 2 === 0,
        })),
        explanation: 'Giải thích mẫu.',
      };
    };

    for (const count of [2, 3, 4] as const) {
      const q = makeNumberedTf(count);

      // Unanswered
      const emptyRes = gradeQuestion(q, createEmptyAnswers(), 'tsa_all_or_nothing');
      expect(emptyRes.status).toBe('unanswered');
      expect(emptyRes.earned).toBe(0);
      expect(emptyRes.totalSubCount).toBe(count);

      // Missing just the last statement -> 0 points under TSA All-or-Nothing
      const almost = createEmptyAnswers();
      almost.trueFalse[q.id] = {};
      q.statements.forEach((st, idx) => {
        almost.trueFalse[q.id][st.key] =
          idx < count - 1 ? st.correct : !st.correct;
      });
      const almostRes = gradeQuestion(q, almost, 'tsa_all_or_nothing');
      expect(almostRes.earned).toBe(0);
      expect(almostRes.status).toBe('incorrect');
      expect(almostRes.correctSubCount).toBe(count - 1);
      expect(almostRes.totalSubCount).toBe(count);

      // All statements right -> full 1.00 point
      const allRight = createEmptyAnswers();
      allRight.trueFalse[q.id] = {};
      for (const st of q.statements) {
        allRight.trueFalse[q.id][st.key] = st.correct;
      }
      const allRes = gradeQuestion(q, allRight, 'tsa_all_or_nothing');
      expect(allRes.earned).toBe(1);
      expect(allRes.status).toBe('correct');
      expect(allRes.correctSubCount).toBe(count);
    }
  });
});
