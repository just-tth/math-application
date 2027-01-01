import type {
  ExamDetectionResult,
  ExamType,
  UploadedFileInfo,
} from '../types/exam';

export const MAX_TEXT_INSPECT_BYTES = 256 * 1024;

const TEXT_INSPECTABLE_EXTENSIONS = new Set(['.txt', '.json', '.tex', '.md']);

const NONE_RESULT: ExamDetectionResult = {
  detectedType: null,
  confidence: 'none',
  reason: '',
};

/**
 * Folds Vietnamese accents and converts to lowercase for resilient keyword matching.
 */
export function foldVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

/**
 * Checks whether a file is safe & eligible for lightweight client-side text inspection.
 */
export function isTextInspectableFile(file: {
  name: string;
  type?: string;
  size?: number;
}): boolean {
  if (typeof file.size === 'number' && file.size > MAX_TEXT_INSPECT_BYTES) {
    return false;
  }

  const lowerName = file.name.trim().toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';
  if (TEXT_INSPECTABLE_EXTENSIONS.has(ext)) {
    return true;
  }

  const mime = (file.type ?? '').toLowerCase();
  return mime === 'application/json' || mime.startsWith('text/');
}

const TSA_FILENAME_PATTERNS: RegExp[] = [
  /(?:^|[\s._-])tsa(?:$|[\s._-]|20\d{2})/,
  /tu[\s._-]*duy/,
  /bach[\s._-]*khoa/,
  /(?:^|[\s._-])hust(?:$|[\s._-])/,
  /dgnl[\s._-]*bk/,
  /(?:^|[\s._-])dgtd(?:$|[\s._-])/,
  /danh[\s._-]*gia[\s._-]*tu[\s._-]*duy/,
];

const THPT_FILENAME_PATTERNS: RegExp[] = [
  /(?:^|[\s._-])thpt(?:qg)?(?:$|[\s._-]|20\d{2})/,
  /tot[\s._-]*nghiep/,
  /bo[\s._-]*gd/,
  /bo[\s._-]*giao[\s._-]*duc/,
  /quoc[\s._-]*gia/,
  /minh[\s._-]*hoa[\s._-]*202[4-9]/,
];

/**
 * Detects whether a file name indicates a TSA (HUST) or THPT exam.
 */
export function detectExamTypeFromFileName(
  fileName: string,
): ExamDetectionResult {
  const trimmed = fileName.trim();
  if (!trimmed) {
    return NONE_RESULT;
  }

  const folded = foldVietnamese(trimmed);
  const tsaHits = TSA_FILENAME_PATTERNS.filter((re) => re.test(folded)).length;
  const thptHits = THPT_FILENAME_PATTERNS.filter((re) =>
    re.test(folded),
  ).length;

  if (tsaHits > 0 && thptHits === 0) {
    return {
      detectedType: 'tsa',
      confidence: 'high',
      reason: `Tự động nhận diện đề TSA (ĐHBK Hà Nội) từ tên file "${trimmed}".`,
    };
  }

  if (thptHits > 0 && tsaHits === 0) {
    return {
      detectedType: 'thpt',
      confidence: 'high',
      reason: `Tự động nhận diện đề THPT Quốc gia từ tên file "${trimmed}".`,
    };
  }

  return NONE_RESULT;
}

interface WeightedPattern {
  regex: RegExp;
  weight: number;
}

const TSA_TEXT_PATTERNS: WeightedPattern[] = [
  { regex: /\btsa\b/, weight: 3 },
  { regex: /tu\s+duy\s+toan\s+hoc/, weight: 3 },
  { regex: /danh\s+gia\s+tu\s+duy/, weight: 3 },
  { regex: /bach\s+khoa\s+ha\s+noi/, weight: 3 },
  { regex: /\bhust\b/, weight: 3 },
  { regex: /all[\s-]*or[\s-]*nothing/, weight: 2 },
  { regex: /multi_select|chon\s+nhieu\s+dap\s+an|chon\s+tat\s+ca/, weight: 2 },
  { regex: /keo\s+tha|drag_drop/, weight: 2 },
  { regex: /\b60\s*phut\b/, weight: 1 },
  { regex: /\b40\s*diem\b/, weight: 1 },
];

const THPT_TEXT_PATTERNS: WeightedPattern[] = [
  { regex: /tot\s+nghiep\s+thpt/, weight: 3 },
  { regex: /\bthpt(?:qg)?\b/, weight: 3 },
  { regex: /bo\s+gd|bo\s+giao\s+duc/, weight: 3 },
  { regex: /thpt_2025|cau\s+truc\s+2025/, weight: 3 },
  { regex: /\b90\s*phut\b/, weight: 2 },
  { regex: /phan\s+i\b[\s\S]{0,1200}phan\s+ii\b[\s\S]{0,1200}phan\s+iii\b/, weight: 2 },
  { regex: /0[,.]10?\s*d[\s\S]{0,40}0[,.]25\s*d[\s\S]{0,40}0[,.]50?\s*d/, weight: 2 },
  { regex: /thang\s+diem\s+10|10[,.]00?\s*diem/, weight: 1 },
];

function extractJsonExamType(raw: string): ExamType | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    const meta =
      obj.meta && typeof obj.meta === 'object'
        ? (obj.meta as Record<string, unknown>)
        : null;

    const rawExamType = obj.examType ?? meta?.examType;
    if (rawExamType === 'tsa' || rawExamType === 'thpt') {
      return rawExamType;
    }

    const rawScoringMode = obj.scoringMode ?? meta?.scoringMode;
    if (rawScoringMode === 'tsa_all_or_nothing') return 'tsa';
    if (rawScoringMode === 'thpt_2025') return 'thpt';

    if (Array.isArray(obj.questions)) {
      const hasTsaFormat = obj.questions.some((q) => {
        if (!q || typeof q !== 'object') return false;
        const type = (q as Record<string, unknown>).type;
        return type === 'multi_select' || type === 'drag_drop';
      });
      if (hasTsaFormat) return 'tsa';
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Inspects plain text / JSON / LaTeX content to identify TSA vs THPT exam format.
 */
export function detectExamTypeFromText(
  content: string,
  sourceLabel?: string,
): ExamDetectionResult {
  const snippet = content.slice(0, MAX_TEXT_INSPECT_BYTES).trim();
  if (!snippet) {
    return NONE_RESULT;
  }

  const labelSuffix = sourceLabel ? ` trong "${sourceLabel}"` : '';

  if (snippet.startsWith('{')) {
    const jsonType = extractJsonExamType(snippet);
    if (jsonType) {
      return {
        detectedType: jsonType,
        confidence: 'high',
        reason:
          jsonType === 'tsa'
            ? `Tự động nhận diện đề TSA (ĐHBK Hà Nội) từ cấu trúc dữ liệu${labelSuffix}.`
            : `Tự động nhận diện đề THPT Quốc gia từ cấu trúc dữ liệu${labelSuffix}.`,
      };
    }
  }

  const folded = foldVietnamese(snippet);
  const tsaScore = TSA_TEXT_PATTERNS.reduce(
    (sum, item) => sum + (item.regex.test(folded) ? item.weight : 0),
    0,
  );
  const thptScore = THPT_TEXT_PATTERNS.reduce(
    (sum, item) => sum + (item.regex.test(folded) ? item.weight : 0),
    0,
  );

  if (tsaScore === 0 && thptScore === 0) {
    return NONE_RESULT;
  }

  if (tsaScore === thptScore) {
    return NONE_RESULT;
  }

  const detectedType: ExamType = tsaScore > thptScore ? 'tsa' : 'thpt';
  const winningScore = Math.max(tsaScore, thptScore);
  const margin = Math.abs(tsaScore - thptScore);
  const confidence: 'high' | 'medium' =
    winningScore >= 3 && margin >= 2 ? 'high' : 'medium';

  return {
    detectedType,
    confidence,
    reason:
      detectedType === 'tsa'
        ? `Tự động nhận diện đề TSA (ĐHBK Hà Nội) từ nội dung file${labelSuffix}.`
        : `Tự động nhận diện đề THPT Quốc gia từ nội dung file${labelSuffix}.`,
  };
}

export interface FileTextSnippets {
  examText?: string;
  answerKeyText?: string;
}

/**
 * Combines filename and optional text snippet inspection across both upload slots.
 * Non-sample user files take strict precedence over pre-filled sample files so
 * dropping a real file smoothly overrides a previously pre-filled opposite sample.
 */
export function detectExamTypeFromFiles(
  examFile: UploadedFileInfo | null,
  answerKeyFile: UploadedFileInfo | null,
  textSnippets?: FileTextSnippets,
): ExamDetectionResult {
  // 1. Prefer inspectable text content from the exam file, then answer key file
  if (textSnippets?.examText) {
    const res = detectExamTypeFromText(
      textSnippets.examText,
      examFile?.name,
    );
    if (res.detectedType) return res;
  }
  if (textSnippets?.answerKeyText) {
    const res = detectExamTypeFromText(
      textSnippets.answerKeyText,
      answerKeyFile?.name,
    );
    if (res.detectedType) return res;
  }

  // 2. Check filenames of user-provided (non-sample) files first
  const userFiles = [examFile, answerKeyFile].filter(
    (f): f is UploadedFileInfo => Boolean(f && !f.isSample),
  );
  const userResults = userFiles
    .map((file) => detectExamTypeFromFileName(file.name))
    .filter((res) => res.detectedType !== null);

  if (userResults.length === 1) {
    return userResults[0];
  }
  if (userResults.length === 2) {
    // If both files agree, or if examFile explicitly names a type, prioritize examFile
    if (userResults[0].detectedType === userResults[1].detectedType) {
      return userResults[0];
    }
    return NONE_RESULT;
  }

  // 3. Fallback to sample files only when no non-sample files gave a signal
  if (examFile) {
    const res = detectExamTypeFromFileName(examFile.name);
    if (res.detectedType) return res;
  }
  if (answerKeyFile) {
    const res = detectExamTypeFromFileName(answerKeyFile.name);
    if (res.detectedType) return res;
  }

  return NONE_RESULT;
}
