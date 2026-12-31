export type ExamPartNumber = 1 | 2 | 3 | 4;

export type McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type TrueFalseStatementKey = 'a' | 'b' | 'c' | 'd';

export interface UploadedFileInfo {
  name: string;
  size: number;
  type: string;
  isSample?: boolean;
}

export interface ExamMeta {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  totalPoints: number;
  subtitle?: string;
  grade?: string;
  code?: string;
}

export interface ExamPartInfo {
  part: ExamPartNumber;
  roman: 'I' | 'II' | 'III' | 'IV';
  title: string;
  shortTitle: string;
  description: string;
  scoringRule: string;
  maxPoints: number;
}

export interface BaseQuestion {
  id: string;
  number: number;
  part: ExamPartNumber;
  prompt: string;
  explanation: string;
  points: number;
}

export interface McqOption {
  key: McqOptionKey;
  text: string;
}

export interface McqQuestion extends BaseQuestion {
  type: 'mcq';
  options: McqOption[];
  correctOption: McqOptionKey;
}

export interface TrueFalseStatement {
  key: TrueFalseStatementKey;
  text: string;
  correct: boolean;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false';
  statements: TrueFalseStatement[];
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  acceptedAnswers: string[];
  displayAnswer?: string;
  placeholder?: string;
  unit?: string;
}

export interface DragDropChip {
  id: string;
  label: string;
}

export interface DragDropSlot {
  id: string;
  prompt: string;
  afterText?: string;
  correctChipId: string;
}

export interface DragDropQuestion extends BaseQuestion {
  type: 'drag_drop';
  mode: 'blank' | 'match';
  chips: DragDropChip[];
  slots: DragDropSlot[];
}

export type Question =
  | McqQuestion
  | TrueFalseQuestion
  | ShortAnswerQuestion
  | DragDropQuestion;

export interface Exam {
  meta: ExamMeta;
  parts: ExamPartInfo[];
  questions: Question[];
}

export interface UserAnswers {
  mcq: Record<string, McqOptionKey>;
  trueFalse: Record<string, Partial<Record<TrueFalseStatementKey, boolean>>>;
  shortAnswer: Record<string, string>;
  dragDrop: Record<string, Record<string, string>>;
}

export type QuestionResultStatus =
  | 'correct'
  | 'partial'
  | 'incorrect'
  | 'unanswered';

export interface TrueFalseStatementResult {
  selected?: boolean;
  correct: boolean;
  isCorrect: boolean;
}

export interface DragDropSlotResult {
  selectedChipId?: string;
  correctChipId: string;
  isCorrect: boolean;
}

export interface QuestionResult {
  questionId: string;
  questionNumber: number;
  part: ExamPartNumber;
  type: Question['type'];
  earned: number;
  max: number;
  status: QuestionResultStatus;
  isAnswered: boolean;
  isComplete: boolean;
  statementResults?: Record<TrueFalseStatementKey, TrueFalseStatementResult>;
  slotResults?: Record<string, DragDropSlotResult>;
  correctSubCount?: number;
  totalSubCount?: number;
}

export interface PartBreakdown {
  part: ExamPartNumber;
  roman: 'I' | 'II' | 'III' | 'IV';
  title: string;
  earned: number;
  max: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
}

export interface GradingResult {
  totalEarned: number;
  totalMax: number;
  partBreakdown: PartBreakdown[];
  resultsByQuestionId: Record<string, QuestionResult>;
  answeredCount: number;
  totalQuestions: number;
}
