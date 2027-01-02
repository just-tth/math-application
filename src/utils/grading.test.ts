import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  ALL_BANK_EXAMS,
  CATALOGS_BY_TYPE,
  EXAMS_BY_TYPE,
  EXAM_BANKS_BY_TYPE,
  SAMPLE_FILES_BY_TYPE,
  THPT_CATALOG,
  THPT_EXAM,
  THPT_EXAM_BANK,
  TSA_CATALOG,
  TSA_EXAM,
  TSA_EXAM_02,
  TSA_EXAM_04,
  TSA_EXAM_06,
  TSA_EXAM_07,
  TSA_EXAM_08,
  TSA_EXAM_BANK,
  getBankExamById,
} from '../data/exams';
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
      case 'true_false': {
        const tfMap: UserAnswers['trueFalse'][string] = {};
        for (const stmt of question.statements) {
          tfMap[stmt.key] = stmt.correct;
        }
        answers.trueFalse[question.id] = tfMap;
        break;
      }
      case 'short_answer':
        if (question.blanks && question.blanks.length > 0) {
          answers.shortAnswerBlanks[question.id] = Object.fromEntries(
            question.blanks.map((blank) => [blank.id, blank.acceptedAnswers[0]]),
          );
        } else {
          answers.shortAnswer[question.id] = question.acceptedAnswers[0];
        }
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
    if (question.type === 'mcq' || question.type === 'multi_select') {
      question.options.forEach((opt) => texts.push(opt.text));
    } else if (question.type === 'true_false') {
      question.statements.forEach((st) => texts.push(st.text));
    } else if (question.type === 'short_answer' && question.blanks) {
      question.blanks.forEach((blank) => texts.push(blank.label));
    } else if (question.type === 'drag_drop') {
      question.chips.forEach((chip) => texts.push(chip.label));
      question.slots.forEach((slot) => {
        texts.push(slot.prompt);
        if (slot.afterText) texts.push(slot.afterText);
      });
    }

    if (question.visual) {
      const v = question.visual;
      if (v.caption) texts.push(v.caption);
      if (v.kind === 'table') {
        texts.push(...v.headers);
        v.rows.forEach((row) => texts.push(...row));
      } else if (v.kind === 'variation_table') {
        texts.push(...v.xValues, ...v.derivativeSigns);
        if (v.derivativeZeros) {
          v.derivativeZeros.forEach((z) => {
            if (z) texts.push(z);
          });
        }
        v.fValues.forEach((fv) => texts.push(fv.value));
        if (v.rowLabels) texts.push(...v.rowLabels);
      }
    }
  }
  return texts;
}

function assertAllLatexValid(exam: Exam, minFormulas: number): number {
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
  return formulaCount;
}

describe('Exam Registry & 16-Exam Kho De Integrity (496 Real Questions + 100 Cataloged Sets)', () => {
  it('registers all 8 THPT and 8 TSA real exams plus 50+50 Day Them catalogs', () => {
    expect(THPT_EXAM_BANK).toHaveLength(8);
    expect(TSA_EXAM_BANK).toHaveLength(8);
    expect(ALL_BANK_EXAMS).toHaveLength(16);
    expect(THPT_CATALOG.totalSets).toBe(50);
    expect(THPT_CATALOG.readySets).toBe(8);
    expect(THPT_CATALOG.items).toHaveLength(50);
    expect(TSA_CATALOG.totalSets).toBe(50);
    expect(TSA_CATALOG.readySets).toBe(8);
    expect(TSA_CATALOG.items).toHaveLength(50);
    expect(CATALOGS_BY_TYPE.thpt).toBe(THPT_CATALOG);
    expect(CATALOGS_BY_TYPE.tsa).toBe(TSA_CATALOG);
    expect(EXAM_BANKS_BY_TYPE.thpt).toBe(THPT_EXAM_BANK);
    expect(EXAM_BANKS_BY_TYPE.tsa).toBe(TSA_EXAM_BANK);
    expect(EXAMS_BY_TYPE.thpt).toBe(THPT_EXAM);
    expect(EXAMS_BY_TYPE.tsa).toBe(TSA_EXAM);

    for (const exam of ALL_BANK_EXAMS) {
      expect(getBankExamById(exam.meta.id)).toBe(exam);
    }
    expect(getBankExamById('does-not-exist')).toBeUndefined();

    expect(SAMPLE_FILES_BY_TYPE.thpt.examFile.name).toBe('De_THPT_01.pdf');
    expect(SAMPLE_FILES_BY_TYPE.thpt.answerKeyFile.name).toBe(
      'Huong_Dan_Giai_THPT_01.pdf',
    );
    expect(SAMPLE_FILES_BY_TYPE.tsa.examFile.name).toBe('De_TSA_01.pdf');
    expect(SAMPLE_FILES_BY_TYPE.tsa.answerKeyFile.name).toBe(
      'Huong_Dan_Giai_TSA_01.pdf',
    );
  });

  it('validates all 8 THPT exams: 22 questions, 90m locked, 10.00 pts, strictly 3 parts', () => {
    const seenIds = new Set<string>();

    for (const exam of THPT_EXAM_BANK) {
      expect(exam.meta.examType).toBe('thpt');
      expect(exam.meta.scoringMode).toBe('thpt_2025');
      expect(exam.meta.durationMinutes).toBe(90);
      expect(exam.meta.timeLocked).toBe(true);
      expect(exam.meta.totalPoints).toBe(10);
      expect(exam.meta.officialQuestionCount).toBe(22);

      expect(exam.parts).toHaveLength(3);
      expect(exam.questions).toHaveLength(22);

      expect(
        roundScore(exam.questions.reduce((acc, q) => acc + q.points, 0)),
      ).toBe(10);
      expect(
        roundScore(exam.parts.reduce((acc, p) => acc + p.maxPoints, 0)),
      ).toBe(10);

      const types = new Set(exam.questions.map((q) => q.type));
      expect(types.has('mcq')).toBe(true);
      expect(types.has('true_false')).toBe(true);
      expect(types.has('short_answer')).toBe(true);
      expect(types.has('drag_drop')).toBe(false);
      expect(types.has('multi_select')).toBe(false);

      expect(exam.questions.filter((q) => q.type === 'mcq')).toHaveLength(12);
      expect(
        exam.questions.filter((q) => q.type === 'true_false'),
      ).toHaveLength(4);
      expect(
        exam.questions.filter((q) => q.type === 'short_answer'),
      ).toHaveLength(6);

      exam.questions.forEach((q, idx) => {
        expect(q.number).toBe(idx + 1);
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);
        if (q.type === 'true_false') {
          expect(q.statements).toHaveLength(4);
        }
      });

      const emptyRes = gradeExam(exam, createEmptyAnswers());
      expect(emptyRes.totalEarned).toBe(0);
      expect(emptyRes.totalMax).toBe(10);
      expect(emptyRes.answeredCount).toBe(0);

      const perfectRes = gradeExam(exam, buildPerfectAnswers(exam));
      expect(perfectRes.totalEarned).toBe(10);
      expect(perfectRes.totalMax).toBe(10);
      expect(perfectRes.answeredCount).toBe(22);
      expect(perfectRes.partBreakdown.map((p) => [p.part, p.earned, p.max])).toEqual([
        [1, 3, 3],
        [2, 4, 4],
        [3, 3, 3],
      ]);
    }

    expect(seenIds.size).toBe(176);
  });

  it('validates all 8 TSA exams: 40 questions × 1.00 = 40.00 pts, 60m locked, real TSA formats', () => {
    const seenIds = new Set<string>();

    for (const exam of TSA_EXAM_BANK) {
      expect(exam.meta.examType).toBe('tsa');
      expect(exam.meta.scoringMode).toBe('tsa_all_or_nothing');
      expect(exam.meta.durationMinutes).toBe(60);
      expect(exam.meta.timeLocked).toBe(true);
      expect(exam.meta.totalPoints).toBe(40);
      expect(exam.meta.officialQuestionCount).toBe(40);
      expect(exam.questions).toHaveLength(40);

      expect(
        roundScore(exam.questions.reduce((acc, q) => acc + q.points, 0)),
      ).toBe(40);

      const tfStmtCounts = new Set<number>();
      let multiBlankCount = 0;
      let dragDropCount = 0;

      exam.questions.forEach((q, idx) => {
        expect(q.number).toBe(idx + 1);
        expect(q.points).toBe(1);
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);

        if (q.type === 'true_false') {
          expect(q.statements.length).toBeGreaterThanOrEqual(2);
          expect(q.statements.length).toBeLessThanOrEqual(4);
          tfStmtCounts.add(q.statements.length);
        }

        if (q.type === 'short_answer' && q.blanks && q.blanks.length > 0) {
          multiBlankCount += 1;
          for (const blank of q.blanks) {
            expect(blank.acceptedAnswers.length).toBeGreaterThan(0);
          }
        }

        if (q.type === 'drag_drop') {
          dragDropCount += 1;
          expect(q.slots.length).toBeGreaterThanOrEqual(2);
          expect(q.chips.length).toBeGreaterThan(q.slots.length);
          const chipIds = new Set(q.chips.map((c) => c.id));
          for (const slot of q.slots) {
            expect(chipIds.has(slot.correctChipId)).toBe(true);
          }
        }

        if (q.type === 'multi_select') {
          expect(q.correctOptions.length).toBeGreaterThanOrEqual(2);
          const optionKeys = new Set(q.options.map((o) => o.key));
          for (const key of q.correctOptions) {
            expect(optionKeys.has(key)).toBe(true);
          }
        }
      });

      expect(tfStmtCounts.has(2)).toBe(true);
      expect(tfStmtCounts.has(3)).toBe(true);
      expect(tfStmtCounts.has(4)).toBe(true);
      expect(multiBlankCount).toBeGreaterThanOrEqual(3);
      expect(dragDropCount).toBeGreaterThanOrEqual(5);

      const emptyRes = gradeExam(exam, createEmptyAnswers());
      expect(emptyRes.totalEarned).toBe(0);
      expect(emptyRes.totalMax).toBe(40);
      expect(emptyRes.answeredCount).toBe(0);

      const perfectRes = gradeExam(exam, buildPerfectAnswers(exam));
      expect(perfectRes.totalEarned).toBe(40);
      expect(perfectRes.totalMax).toBe(40);
      expect(perfectRes.answeredCount).toBe(40);
    }

    expect(seenIds.size).toBe(320);

    // Specifically verify multi_select across TSA exams (TSA_EXAM_07 has 0 multi_select in source PDF)
    const tsa02Q16 = TSA_EXAM_02.questions.find((q) => q.number === 16);
    expect(tsa02Q16?.type).toBe('multi_select');
    if (tsa02Q16?.type === 'multi_select') {
      expect(tsa02Q16.correctOptions).toEqual(['A', 'B', 'D']);
    }

    const tsa04Q24 = TSA_EXAM_04.questions.find((q) => q.number === 24);
    expect(tsa04Q24?.type).toBe('multi_select');
    if (tsa04Q24?.type === 'multi_select') {
      expect(tsa04Q24.correctOptions).toEqual(['A', 'B', 'D']);
    }

    for (const examWithMulti of [TSA_EXAM_02, TSA_EXAM_04, TSA_EXAM_06, TSA_EXAM_08]) {
      expect(
        examWithMulti.questions.filter((q) => q.type === 'multi_select').length,
      ).toBeGreaterThanOrEqual(1);
    }
    expect(
      TSA_EXAM_07.questions.filter((q) => q.type === 'multi_select'),
    ).toHaveLength(0);
  });

  it('parses every inline and display LaTeX formula cleanly across all 16 exams (496 questions) with KaTeX strict error mode', () => {
    let totalFormulas = 0;
    for (const exam of THPT_EXAM_BANK) {
      totalFormulas += assertAllLatexValid(exam, 150);
    }
    for (const exam of TSA_EXAM_BANK) {
      totalFormulas += assertAllLatexValid(exam, 300);
    }
    expect(totalFormulas).toBeGreaterThan(3200);
  });

  it('keeps raw SVG text labels free of LaTeX dollar delimiters across all 16 exams', () => {
    for (const exam of ALL_BANK_EXAMS) {
      for (const q of exam.questions) {
        const v = q.visual;
        if (!v) continue;
        const rawSvgLabels: (string | undefined)[] = [];
        if (v.kind === 'cone') {
          rawSvgLabels.push(v.radiusLabel, v.heightLabel, v.slantLabel);
        } else if (v.kind === 'parabola') {
          rawSvgLabels.push(v.widthLabel, v.heightLabel);
        } else if (v.kind === 'pyramid') {
          rawSvgLabels.push(v.baseLabel, v.heightLabel);
        } else if (v.kind === 'box') {
          rawSvgLabels.push(
            v.dimensions?.length,
            v.dimensions?.width,
            v.dimensions?.height,
          );
        } else if (v.kind === 'derivative_graph') {
          rawSvgLabels.push(...v.rootLabels, v.curveLabel);
        } else if (v.kind === 'grid') {
          rawSvgLabels.push(v.startLabel, v.endLabel);
        } else if (v.kind === 'weighted_graph') {
          rawSvgLabels.push(
            ...v.vertices,
            ...v.edges.map((e) => e.weight),
          );
        }
        for (const label of rawSvgLabels) {
          if (label !== undefined) {
            expect(label.includes('$')).toBe(false);
          }
        }
      }
    }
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
  const tfQuestion = THPT_EXAM.questions.find(
    (q): q is TrueFalseQuestion => q.type === 'true_false',
  )!;

  it('awards 0, 0.1, 0.25, 0.5, 1.0 points across 0..4 correct statements', () => {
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
});

describe('TSA All-or-Nothing scoring mode (tsa_all_or_nothing)', () => {
  const multiQ = TSA_EXAM_02.questions.find((q) => q.type === 'multi_select')!;
  const ddQ = TSA_EXAM.questions.find((q) => q.type === 'drag_drop')!;

  it('grades multi_select strictly all-or-nothing (missing or extra option -> 0 pts)', () => {
    if (multiQ.type !== 'multi_select') throw new Error('Expected multi_select');
    const emptyRes = gradeQuestion(
      multiQ,
      createEmptyAnswers(),
      'tsa_all_or_nothing',
    );
    expect(emptyRes.status).toBe('unanswered');
    expect(emptyRes.earned).toBe(0);
    expect(isQuestionAnswered(multiQ, createEmptyAnswers())).toBe(false);

    // Exact match (order independent): ['A', 'B', 'D']
    const exactAns = createEmptyAnswers();
    exactAns.multiSelect[multiQ.id] = ['D', 'A', 'B'];
    const exactRes = gradeQuestion(multiQ, exactAns, 'tsa_all_or_nothing');
    expect(exactRes.status).toBe('correct');
    expect(exactRes.earned).toBe(1);
    expect(exactRes.correctSubCount).toBe(3);
    expect(exactRes.totalSubCount).toBe(3);
    expect(isQuestionAnswered(multiQ, exactAns)).toBe(true);
    expect(isQuestionComplete(multiQ, exactAns)).toBe(true);

    // Missing one correct option -> 0 pts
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

  it('grades drag_drop all-or-nothing under TSA vs proportional under thpt_2025', () => {
    if (ddQ.type !== 'drag_drop') throw new Error('Expected drag_drop');
    const correctIds = new Set(ddQ.slots.map((s) => s.correctChipId));
    const distractor = ddQ.chips.find((c) => !correctIds.has(c.id))!;

    const partialAns = createEmptyAnswers();
    partialAns.dragDrop[ddQ.id] = {};
    ddQ.slots.forEach((slot, idx) => {
      partialAns.dragDrop[ddQ.id][slot.id] =
        idx < ddQ.slots.length - 1 ? slot.correctChipId : distractor.id;
    });

    // TSA All-or-Nothing -> 0 pts
    const tsaRes = gradeQuestion(ddQ, partialAns, 'tsa_all_or_nothing');
    expect(tsaRes.earned).toBe(0);
    expect(tsaRes.status).toBe('incorrect');
    expect(tsaRes.correctSubCount).toBe(ddQ.slots.length - 1);
    expect(tsaRes.totalSubCount).toBe(ddQ.slots.length);

    // THPT proportional mode -> partial pts
    const propRes = gradeQuestion(ddQ, partialAns, 'thpt_2025');
    expect(propRes.earned).toBe(
      roundScore(((ddQ.slots.length - 1) / ddQ.slots.length) * ddQ.points),
    );
    expect(propRes.status).toBe('partial');

    // All slots correct under TSA -> full 1.00 pt
    const fullAns = createEmptyAnswers();
    fullAns.dragDrop[ddQ.id] = Object.fromEntries(
      ddQ.slots.map((slot) => [slot.id, slot.correctChipId]),
    );
    const fullTsaRes = gradeQuestion(ddQ, fullAns, 'tsa_all_or_nothing');
    expect(fullTsaRes.earned).toBe(1);
    expect(fullTsaRes.status).toBe('correct');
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
      const emptyRes = gradeQuestion(
        q,
        createEmptyAnswers(),
        'tsa_all_or_nothing',
      );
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
