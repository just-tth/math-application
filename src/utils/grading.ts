import type {
  DragDropSlotResult,
  Exam,
  ExamPartNumber,
  ExamPartRoman,
  GradingResult,
  MultiSelectOptionKey,
  MultiSelectOptionResult,
  PartBreakdown,
  Question,
  QuestionResult,
  QuestionType,
  ScoringMode,
  ShortAnswerBlankResult,
  TrueFalseStatementKey,
  TrueFalseStatementResult,
  TypeBreakdown,
  UserAnswers,
} from '../types/exam';

const PART_ROMAN: Record<ExamPartNumber, ExamPartRoman> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
};

const DEFAULT_PART_TITLE: Record<ExamPartNumber, string> = {
  1: 'Phần I. Trắc nghiệm nhiều lựa chọn',
  2: 'Phần II. Trắc nghiệm Đúng / Sai',
  3: 'Phần III. Trắc nghiệm trả lời ngắn',
  4: 'Phần IV. Kéo thả',
  5: 'Phần V. Chọn nhiều đáp án',
};

export const QUESTION_TYPE_ORDER: QuestionType[] = [
  'mcq',
  'multi_select',
  'true_false',
  'short_answer',
  'drag_drop',
];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Trắc nghiệm 1 đáp án',
  multi_select: 'Chọn nhiều đáp án',
  true_false: 'Đúng / Sai theo cột',
  short_answer: 'Trả lời ngắn',
  drag_drop: 'Kéo thả',
};

const UNICODE_MINUS_REGEX = /[\u2212\u2013\u2014\uFE63\uFF0D]/g;
const NUMERIC_LITERAL_REGEX = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

/**
 * Safely rounds a score to 2 decimal places and avoids -0.
 */
export function roundScore(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

/**
 * Creates a fresh, empty UserAnswers object.
 */
export function createEmptyAnswers(): UserAnswers {
  return {
    mcq: {},
    multiSelect: {},
    trueFalse: {},
    shortAnswer: {},
    shortAnswerBlanks: {},
    dragDrop: {},
  };
}

/**
 * Exact Vietnamese THPT 2025 rubric for 4-statement True/False questions:
 * 0 -> 0, 1 -> 0.1, 2 -> 0.25, 3 -> 0.5, 4 -> 1.0
 */
export function gradeTrueFalseCount(correctSubCount: number): number {
  if (correctSubCount <= 0) return 0;
  if (correctSubCount === 1) return 0.1;
  if (correctSubCount === 2) return 0.25;
  if (correctSubCount === 3) return 0.5;
  return 1.0;
}

/**
 * Normalizes a short-answer string for fair numeric comparison:
 * - Trims whitespace & collapses inner spaces
 * - Replaces commas with dots
 * - Replaces Unicode minus/dash symbols with ASCII '-'
 * - Canonicalizes numeric literals (e.g. "2.50" -> "2.5", "-0" -> "0", "+0,930" -> "0.93")
 */
export function normalizeShortAnswer(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(UNICODE_MINUS_REGEX, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  if (cleaned.length === 0) {
    return '';
  }

  if (NUMERIC_LITERAL_REGEX.test(cleaned)) {
    const num = Number(cleaned);
    if (Number.isFinite(num)) {
      return num === 0 ? '0' : String(num);
    }
  }

  return cleaned.toLowerCase();
}

/**
 * Returns true if the student's raw short answer matches any accepted answer after normalization.
 */
export function isShortAnswerCorrect(
  rawAnswer: string,
  acceptedAnswers: string[],
): boolean {
  const normalizedInput = normalizeShortAnswer(rawAnswer);
  if (!normalizedInput) {
    return false;
  }
  return acceptedAnswers.some(
    (accepted) => normalizeShortAnswer(accepted) === normalizedInput,
  );
}

/**
 * Returns true if the student has provided at least one response for the question.
 * For True/False, multi-blank Short Answer, and Drag/Drop, partial interaction counts as answered.
 */
export function isQuestionAnswered(
  question: Question,
  answers: UserAnswers,
): boolean {
  switch (question.type) {
    case 'mcq':
      return answers.mcq[question.id] !== undefined;
    case 'multi_select':
      return (answers.multiSelect[question.id]?.length ?? 0) > 0;
    case 'true_false': {
      const entry = answers.trueFalse[question.id];
      if (!entry) return false;
      return question.statements.some(
        (statement) => typeof entry[statement.key] === 'boolean',
      );
    }
    case 'short_answer': {
      if (question.blanks && question.blanks.length > 0) {
        const entry = answers.shortAnswerBlanks?.[question.id];
        if (!entry) return false;
        return question.blanks.some(
          (blank) => (entry[blank.id] ?? '').trim().length > 0,
        );
      }
      return (answers.shortAnswer[question.id] ?? '').trim().length > 0;
    }
    case 'drag_drop': {
      const entry = answers.dragDrop[question.id];
      if (!entry) return false;
      return question.slots.some((slot) => Boolean(entry[slot.id]));
    }
  }
}

/**
 * Returns true if the student has fully completed every sub-item of the question.
 */
export function isQuestionComplete(
  question: Question,
  answers: UserAnswers,
): boolean {
  switch (question.type) {
    case 'mcq':
      return answers.mcq[question.id] !== undefined;
    case 'multi_select':
      return (answers.multiSelect[question.id]?.length ?? 0) > 0;
    case 'true_false': {
      const entry = answers.trueFalse[question.id];
      if (!entry) return false;
      return question.statements.every(
        (statement) => typeof entry[statement.key] === 'boolean',
      );
    }
    case 'short_answer': {
      if (question.blanks && question.blanks.length > 0) {
        const entry = answers.shortAnswerBlanks?.[question.id];
        if (!entry) return false;
        return question.blanks.every(
          (blank) => (entry[blank.id] ?? '').trim().length > 0,
        );
      }
      return (answers.shortAnswer[question.id] ?? '').trim().length > 0;
    }
    case 'drag_drop': {
      const entry = answers.dragDrop[question.id];
      if (!entry) return false;
      return question.slots.every((slot) => Boolean(entry[slot.id]));
    }
  }
}

/**
 * Grades a single question against the student's answers under the active scoringMode.
 * - `thpt_2025`: tiered rubric for 4-statement True/False (0/0.1/0.25/0.5/1.0), proportional Drag/Drop & multi-blank.
 * - `tsa_all_or_nothing`: Multi-Select, 2-4 statement True/False, multi-blank Short Answer, and Drag/Drop
 *   require 100% match across all sub-items to earn full points.
 */
export function gradeQuestion(
  question: Question,
  answers: UserAnswers,
  scoringMode: ScoringMode = 'thpt_2025',
): QuestionResult {
  const max = roundScore(question.points);
  const answered = isQuestionAnswered(question, answers);
  const complete = isQuestionComplete(question, answers);

  switch (question.type) {
    case 'mcq': {
      const selected = answers.mcq[question.id];
      if (!selected) {
        return {
          questionId: question.id,
          questionNumber: question.number,
          part: question.part,
          type: question.type,
          earned: 0,
          max,
          status: 'unanswered',
          isAnswered: false,
          isComplete: false,
        };
      }
      const isCorrect = selected === question.correctOption;
      return {
        questionId: question.id,
        questionNumber: question.number,
        part: question.part,
        type: question.type,
        earned: isCorrect ? max : 0,
        max,
        status: isCorrect ? 'correct' : 'incorrect',
        isAnswered: true,
        isComplete: true,
      };
    }

    case 'multi_select': {
      const selectedList = answers.multiSelect[question.id] ?? [];
      const selectedSet = new Set<MultiSelectOptionKey>(selectedList);
      const correctSet = new Set<MultiSelectOptionKey>(question.correctOptions);
      const multiSelectResults: Partial<
        Record<MultiSelectOptionKey, MultiSelectOptionResult>
      > = {};

      for (const option of question.options) {
        multiSelectResults[option.key] = {
          selected: selectedSet.has(option.key),
          isCorrectOption: correctSet.has(option.key),
        };
      }

      let correctSubCount = 0;
      for (const key of correctSet) {
        if (selectedSet.has(key)) {
          correctSubCount += 1;
        }
      }

      const isExactMatch =
        selectedSet.size === correctSet.size &&
        correctSubCount === correctSet.size;

      let status: QuestionResult['status'];
      let earned: number;
      if (selectedSet.size === 0) {
        status = 'unanswered';
        earned = 0;
      } else if (isExactMatch) {
        status = 'correct';
        earned = max;
      } else {
        status = 'incorrect';
        earned = 0;
      }

      return {
        questionId: question.id,
        questionNumber: question.number,
        part: question.part,
        type: question.type,
        earned,
        max,
        status,
        isAnswered: answered,
        isComplete: complete,
        multiSelectResults,
        correctSubCount,
        totalSubCount: correctSet.size,
      };
    }

    case 'true_false': {
      const entry = answers.trueFalse[question.id] ?? {};
      const statementResults: Partial<
        Record<TrueFalseStatementKey, TrueFalseStatementResult>
      > = {};
      let correctSubCount = 0;
      let answeredSubCount = 0;

      for (const statement of question.statements) {
        const selected = entry[statement.key];
        const hasSelection = typeof selected === 'boolean';
        if (hasSelection) {
          answeredSubCount += 1;
        }
        const isCorrect = hasSelection && selected === statement.correct;
        if (isCorrect) {
          correctSubCount += 1;
        }
        statementResults[statement.key] = {
          selected,
          correct: statement.correct,
          isCorrect,
        };
      }

      const totalSubCount = question.statements.length;
      const isAllCorrect =
        totalSubCount > 0 && correctSubCount === totalSubCount;
      let earned: number;
      let status: QuestionResult['status'];

      if (scoringMode === 'tsa_all_or_nothing') {
        if (answeredSubCount === 0) {
          earned = 0;
          status = 'unanswered';
        } else if (isAllCorrect) {
          earned = max;
          status = 'correct';
        } else {
          earned = 0;
          status = 'incorrect';
        }
      } else {
        const ratio =
          totalSubCount === 4
            ? gradeTrueFalseCount(correctSubCount)
            : totalSubCount > 0
              ? correctSubCount / totalSubCount
              : 0;
        earned = roundScore(ratio * question.points);
        if (answeredSubCount === 0) {
          status = 'unanswered';
        } else if (isAllCorrect) {
          status = 'correct';
        } else if (earned > 0) {
          status = 'partial';
        } else {
          status = 'incorrect';
        }
      }

      return {
        questionId: question.id,
        questionNumber: question.number,
        part: question.part,
        type: question.type,
        earned,
        max,
        status,
        isAnswered: answered,
        isComplete: complete,
        statementResults,
        correctSubCount,
        totalSubCount,
      };
    }

    case 'short_answer': {
      if (question.blanks && question.blanks.length > 0) {
        const entry = answers.shortAnswerBlanks?.[question.id] ?? {};
        const blankResults: Record<string, ShortAnswerBlankResult> = {};
        let correctSubCount = 0;
        let answeredSubCount = 0;

        for (const blank of question.blanks) {
          const rawValue = entry[blank.id] ?? '';
          if (rawValue.trim().length > 0) {
            answeredSubCount += 1;
          }
          const isCorrect = isShortAnswerCorrect(
            rawValue,
            blank.acceptedAnswers,
          );
          if (isCorrect) {
            correctSubCount += 1;
          }
          blankResults[blank.id] = {
            rawValue,
            displayAnswer: blank.displayAnswer,
            isCorrect,
          };
        }

        const totalSubCount = question.blanks.length;
        const isAllCorrect = correctSubCount === totalSubCount;
        let earned: number;
        let status: QuestionResult['status'];

        if (scoringMode === 'tsa_all_or_nothing') {
          if (answeredSubCount === 0) {
            earned = 0;
            status = 'unanswered';
          } else if (isAllCorrect) {
            earned = max;
            status = 'correct';
          } else {
            earned = 0;
            status = 'incorrect';
          }
        } else {
          earned = roundScore((correctSubCount / totalSubCount) * question.points);
          if (answeredSubCount === 0) {
            status = 'unanswered';
          } else if (isAllCorrect) {
            status = 'correct';
          } else if (earned > 0) {
            status = 'partial';
          } else {
            status = 'incorrect';
          }
        }

        return {
          questionId: question.id,
          questionNumber: question.number,
          part: question.part,
          type: question.type,
          earned,
          max,
          status,
          isAnswered: answered,
          isComplete: complete,
          blankResults,
          correctSubCount,
          totalSubCount,
        };
      }

      const raw = answers.shortAnswer[question.id] ?? '';
      if (raw.trim().length === 0) {
        return {
          questionId: question.id,
          questionNumber: question.number,
          part: question.part,
          type: question.type,
          earned: 0,
          max,
          status: 'unanswered',
          isAnswered: false,
          isComplete: false,
        };
      }
      const isCorrect = isShortAnswerCorrect(raw, question.acceptedAnswers);
      return {
        questionId: question.id,
        questionNumber: question.number,
        part: question.part,
        type: question.type,
        earned: isCorrect ? max : 0,
        max,
        status: isCorrect ? 'correct' : 'incorrect',
        isAnswered: true,
        isComplete: true,
      };
    }

    case 'drag_drop': {
      const entry = answers.dragDrop[question.id] ?? {};
      const slotResults: Record<string, DragDropSlotResult> = {};
      let correctSubCount = 0;
      let answeredSubCount = 0;

      for (const slot of question.slots) {
        const selectedChipId = entry[slot.id] || undefined;
        if (selectedChipId) {
          answeredSubCount += 1;
        }
        const isCorrect = selectedChipId === slot.correctChipId;
        if (isCorrect) {
          correctSubCount += 1;
        }
        slotResults[slot.id] = {
          selectedChipId,
          correctChipId: slot.correctChipId,
          isCorrect,
        };
      }

      const slotCount = question.slots.length;
      const isAllCorrect = slotCount > 0 && correctSubCount === slotCount;
      let earned: number;
      let status: QuestionResult['status'];

      if (scoringMode === 'tsa_all_or_nothing') {
        if (answeredSubCount === 0) {
          earned = 0;
          status = 'unanswered';
        } else if (isAllCorrect) {
          earned = max;
          status = 'correct';
        } else {
          earned = 0;
          status = 'incorrect';
        }
      } else {
        earned =
          slotCount > 0
            ? roundScore((correctSubCount / slotCount) * question.points)
            : 0;
        if (answeredSubCount === 0) {
          status = 'unanswered';
        } else if (isAllCorrect) {
          status = 'correct';
        } else if (earned > 0) {
          status = 'partial';
        } else {
          status = 'incorrect';
        }
      }

      return {
        questionId: question.id,
        questionNumber: question.number,
        part: question.part,
        type: question.type,
        earned,
        max,
        status,
        isAnswered: answered,
        isComplete: complete,
        slotResults,
        correctSubCount,
        totalSubCount: slotCount,
      };
    }
  }
}

/**
 * Computes breakdown grouped by question format (especially useful for TSA's 5 formats).
 */
export function buildTypeBreakdown(
  questions: Question[],
  resultsByQuestionId: Record<string, QuestionResult>,
): TypeBreakdown[] {
  const map = new Map<QuestionType, TypeBreakdown>();
  for (const type of QUESTION_TYPE_ORDER) {
    map.set(type, {
      type,
      label: QUESTION_TYPE_LABELS[type],
      earned: 0,
      max: 0,
      correctCount: 0,
      partialCount: 0,
      incorrectCount: 0,
      unansweredCount: 0,
      totalQuestions: 0,
    });
  }

  for (const question of questions) {
    const result = resultsByQuestionId[question.id];
    const entry = map.get(question.type);
    if (!result || !entry) continue;

    entry.earned = roundScore(entry.earned + result.earned);
    entry.max = roundScore(entry.max + result.max);
    entry.totalQuestions += 1;
    if (result.status === 'correct') {
      entry.correctCount += 1;
    } else if (result.status === 'partial') {
      entry.partialCount += 1;
    } else if (result.status === 'incorrect') {
      entry.incorrectCount += 1;
    } else {
      entry.unansweredCount += 1;
    }
  }

  return QUESTION_TYPE_ORDER.map((type) => map.get(type)!).filter(
    (entry) => entry.totalQuestions > 0,
  );
}

/**
 * Grades an entire exam and returns total score, part-by-part breakdown,
 * question-type breakdown, and per-question results.
 */
export function gradeExam(exam: Exam, answers: UserAnswers): GradingResult {
  const scoringMode = exam.meta.scoringMode;
  const resultsByQuestionId: Record<string, QuestionResult> = {};
  let rawTotalEarned = 0;
  let rawTotalMax = 0;
  let answeredCount = 0;

  const partMetaMap = new Map(exam.parts.map((info) => [info.part, info]));
  const partOrder: ExamPartNumber[] = [1, 2, 3, 4, 5];

  const breakdownMap = new Map<ExamPartNumber, PartBreakdown>();
  for (const part of partOrder) {
    const info = partMetaMap.get(part);
    breakdownMap.set(part, {
      part,
      roman: info?.roman ?? PART_ROMAN[part],
      title: info?.title ?? DEFAULT_PART_TITLE[part],
      earned: 0,
      max: 0,
      correctCount: 0,
      partialCount: 0,
      incorrectCount: 0,
      unansweredCount: 0,
      totalQuestions: 0,
    });
  }

  for (const question of exam.questions) {
    const result = gradeQuestion(question, answers, scoringMode);
    resultsByQuestionId[question.id] = result;
    rawTotalEarned += result.earned;
    rawTotalMax += result.max;
    if (result.isAnswered) {
      answeredCount += 1;
    }

    const partEntry = breakdownMap.get(question.part);
    if (partEntry) {
      partEntry.earned = roundScore(partEntry.earned + result.earned);
      partEntry.max = roundScore(partEntry.max + result.max);
      partEntry.totalQuestions += 1;
      if (result.status === 'correct') {
        partEntry.correctCount += 1;
      } else if (result.status === 'partial') {
        partEntry.partialCount += 1;
      } else if (result.status === 'incorrect') {
        partEntry.incorrectCount += 1;
      } else {
        partEntry.unansweredCount += 1;
      }
    }
  }

  const partBreakdown = partOrder
    .map((part) => breakdownMap.get(part)!)
    .filter((entry) => entry.totalQuestions > 0);

  const typeBreakdown = buildTypeBreakdown(exam.questions, resultsByQuestionId);

  return {
    scoringMode,
    totalEarned: roundScore(rawTotalEarned),
    totalMax: roundScore(rawTotalMax),
    partBreakdown,
    typeBreakdown,
    resultsByQuestionId,
    answeredCount,
    totalQuestions: exam.questions.length,
  };
}
