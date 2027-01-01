export type ExamType = 'thpt' | 'tsa';

export type ScoringMode = 'thpt_2025' | 'tsa_all_or_nothing';

export type QuestionMarker = 'review' | 'stuck';

export type HighlightColor = 'yellow' | 'green' | 'pink';

export type ExamViewMode = 'list' | 'single';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type ExamPartNumber = 1 | 2 | 3 | 4 | 5;

export type ExamPartRoman = 'I' | 'II' | 'III' | 'IV' | 'V';

export type McqOptionKey = 'A' | 'B' | 'C' | 'D';

export type MultiSelectOptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type TrueFalseStatementKey =
  | 'a'
  | 'b'
  | 'c'
  | 'd'
  | '1'
  | '2'
  | '3'
  | '4';

export type QuestionType =
  | 'mcq'
  | 'multi_select'
  | 'true_false'
  | 'short_answer'
  | 'drag_drop';

export interface UploadedFileInfo {
  name: string;
  size: number;
  type: string;
  isSample?: boolean;
}

export interface ExamMeta {
  id: string;
  examType: ExamType;
  scoringMode: ScoringMode;
  timeLocked: true;
  organization: string;
  officialQuestionCount: number;
  title: string;
  subject: string;
  durationMinutes: number;
  totalPoints: number;
  subtitle?: string;
  grade?: string;
  code?: string;
  sourceTag?: string;
  sessionLabel?: string;
  setNumber?: number;
  sourcePdfName?: string;
  answerPdfName?: string;
}

export interface ExamPartInfo {
  part: ExamPartNumber;
  roman: ExamPartRoman;
  title: string;
  shortTitle: string;
  description: string;
  scoringRule: string;
  maxPoints: number;
}

export interface TableVisual {
  kind: 'table';
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface VariationTableValue {
  value: string;
  position: 'top' | 'mid' | 'bottom';
}

export interface VariationTableVisual {
  kind: 'variation_table';
  xValues: string[];
  derivativeSigns: string[];
  derivativeZeros?: (string | null)[];
  fValues: VariationTableValue[];
  arrows: ('up' | 'down')[];
  rowLabels?: [string, string, string];
  caption?: string;
}

export interface ConeVisual {
  kind: 'cone';
  radiusLabel: string;
  heightLabel: string;
  slantLabel?: string;
  caption?: string;
}

export interface ParabolaVisual {
  kind: 'parabola';
  widthLabel: string;
  heightLabel: string;
  caption?: string;
}

export interface PyramidVisual {
  kind: 'pyramid';
  baseLabel?: string;
  heightLabel?: string;
  caption?: string;
}

export interface BoxVisual {
  kind: 'box';
  label?: string;
  dimensions?: {
    length?: string;
    width?: string;
    height?: string;
  };
  caption?: string;
}

export interface DerivativeGraphVisual {
  kind: 'derivative_graph';
  roots: [number, number, number];
  rootLabels: [string, string, string];
  startsNegative?: boolean;
  curveLabel?: string;
  caption?: string;
}

export interface GridVisual {
  kind: 'grid';
  cols: number;
  rows: number;
  startLabel?: string;
  endLabel?: string;
  caption?: string;
}

export interface WeightedGraphEdge {
  from: string;
  to: string;
  weight: string;
}

export interface WeightedGraphVisual {
  kind: 'weighted_graph';
  vertices: [string, string, string, string];
  edges: WeightedGraphEdge[];
  caption?: string;
}

export type QuestionVisual =
  | TableVisual
  | VariationTableVisual
  | ConeVisual
  | ParabolaVisual
  | PyramidVisual
  | BoxVisual
  | DerivativeGraphVisual
  | GridVisual
  | WeightedGraphVisual;

export interface BaseQuestion {
  id: string;
  number: number;
  part: ExamPartNumber;
  prompt: string;
  explanation: string;
  points: number;
  visual?: QuestionVisual;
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

export interface MultiSelectOption {
  key: MultiSelectOptionKey;
  text: string;
}

export interface MultiSelectQuestion extends BaseQuestion {
  type: 'multi_select';
  options: MultiSelectOption[];
  correctOptions: MultiSelectOptionKey[];
  minSelectHint?: string;
}

export interface TrueFalseStatement {
  key: TrueFalseStatementKey;
  text: string;
  correct: boolean;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false';
  statements: TrueFalseStatement[];
  labelStyle?: 'letter' | 'number';
}

export interface ShortAnswerBlank {
  id: string;
  label: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  placeholder?: string;
  unit?: string;
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  acceptedAnswers: string[];
  displayAnswer?: string;
  placeholder?: string;
  unit?: string;
  blanks?: ShortAnswerBlank[];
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
  leftColumnTitle?: string;
  rightColumnTitle?: string;
}

export type Question =
  | McqQuestion
  | MultiSelectQuestion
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
  multiSelect: Record<string, MultiSelectOptionKey[]>;
  trueFalse: Record<string, Partial<Record<TrueFalseStatementKey, boolean>>>;
  shortAnswer: Record<string, string>;
  shortAnswerBlanks: Record<string, Record<string, string>>;
  dragDrop: Record<string, Record<string, string>>;
}

export type QuestionResultStatus =
  | 'correct'
  | 'partial'
  | 'incorrect'
  | 'unanswered';

export interface MultiSelectOptionResult {
  selected: boolean;
  isCorrectOption: boolean;
}

export interface TrueFalseStatementResult {
  selected?: boolean;
  correct: boolean;
  isCorrect: boolean;
}

export interface ShortAnswerBlankResult {
  rawValue: string;
  displayAnswer: string;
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
  type: QuestionType;
  earned: number;
  max: number;
  status: QuestionResultStatus;
  isAnswered: boolean;
  isComplete: boolean;
  multiSelectResults?: Partial<
    Record<MultiSelectOptionKey, MultiSelectOptionResult>
  >;
  statementResults?: Partial<
    Record<TrueFalseStatementKey, TrueFalseStatementResult>
  >;
  blankResults?: Record<string, ShortAnswerBlankResult>;
  slotResults?: Record<string, DragDropSlotResult>;
  correctSubCount?: number;
  totalSubCount?: number;
}

export interface PartBreakdown {
  part: ExamPartNumber;
  roman: ExamPartRoman;
  title: string;
  earned: number;
  max: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
}

export interface TypeBreakdown {
  type: QuestionType;
  label: string;
  earned: number;
  max: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
}

export interface GradingResult {
  scoringMode: ScoringMode;
  totalEarned: number;
  totalMax: number;
  partBreakdown: PartBreakdown[];
  typeBreakdown: TypeBreakdown[];
  resultsByQuestionId: Record<string, QuestionResult>;
  answeredCount: number;
  totalQuestions: number;
}

export interface TextHighlight {
  id: string;
  start: number;
  end: number;
  color: HighlightColor;
}

export type HighlightMap = Record<string, TextHighlight[]>;

export type QuestionMarkerMap = Record<string, QuestionMarker>;

export type EliminatedOptionsMap = Record<string, string[]>;

export interface ExamDetectionResult {
  detectedType: ExamType | null;
  confidence: 'high' | 'medium' | 'none';
  reason: string;
}

export interface PracticeAttemptRecord {
  examId: string;
  examType: ExamType;
  earned: number;
  max: number;
  elapsedSeconds: number;
  answeredCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface PracticeExamHistoryEntry {
  attempts: number;
  bestScore: number;
  lastScore: number;
  maxScore: number;
  lastElapsedSeconds: number;
  lastCompletedAt: string;
}

export type PracticeHistoryMap = Record<string, PracticeExamHistoryEntry>;
