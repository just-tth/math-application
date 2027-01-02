import type { Exam, ExamType, UploadedFileInfo } from '../types/exam';
import {
  THPT_CATALOG,
  THPT_EXAM_01,
  THPT_EXAM_02,
  THPT_EXAM_03,
  THPT_EXAM_04,
  THPT_EXAM_05,
  THPT_EXAM_06,
  THPT_EXAM_07,
  THPT_EXAM_08,
  THPT_EXAM_BANK,
  type CatalogItem,
  type ExamCatalog,
} from '../../kho-de/toan-thpt';
import {
  TSA_CATALOG,
  TSA_EXAM_01,
  TSA_EXAM_02,
  TSA_EXAM_03,
  TSA_EXAM_04,
  TSA_EXAM_05,
  TSA_EXAM_06,
  TSA_EXAM_07,
  TSA_EXAM_08,
  TSA_EXAM_BANK,
} from '../../kho-de/toan-tsa-hust';

export type { CatalogItem, ExamCatalog };

export {
  THPT_CATALOG,
  THPT_EXAM_01,
  THPT_EXAM_02,
  THPT_EXAM_03,
  THPT_EXAM_04,
  THPT_EXAM_05,
  THPT_EXAM_06,
  THPT_EXAM_07,
  THPT_EXAM_08,
  THPT_EXAM_BANK,
  TSA_CATALOG,
  TSA_EXAM_01,
  TSA_EXAM_02,
  TSA_EXAM_03,
  TSA_EXAM_04,
  TSA_EXAM_05,
  TSA_EXAM_06,
  TSA_EXAM_07,
  TSA_EXAM_08,
  TSA_EXAM_BANK,
};

export const THPT_EXAM: Exam = THPT_EXAM_01;
export const TSA_EXAM: Exam = TSA_EXAM_01;

export const EXAMS_BY_TYPE: Record<ExamType, Exam> = {
  thpt: THPT_EXAM_01,
  tsa: TSA_EXAM_01,
};

export const EXAM_BANKS_BY_TYPE: Record<ExamType, Exam[]> = {
  thpt: THPT_EXAM_BANK,
  tsa: TSA_EXAM_BANK,
};

export const CATALOGS_BY_TYPE: Record<ExamType, ExamCatalog> = {
  thpt: THPT_CATALOG,
  tsa: TSA_CATALOG,
};

export const ALL_BANK_EXAMS: Exam[] = [...THPT_EXAM_BANK, ...TSA_EXAM_BANK];

export function getMinimalSetLabel(exam: Exam): string {
  return `Đề số ${String(exam.meta.setNumber ?? 1).padStart(2, '0')}`;
}

export function getMinimalExamTitle(exam: Exam): string {
  const room = exam.meta.examType === 'tsa' ? 'Phòng luyện TSA' : 'Phòng luyện THPT';
  return `${getMinimalSetLabel(exam)} · ${room}`;
}

const EXAM_BY_ID = new Map<string, Exam>(
  ALL_BANK_EXAMS.map((exam) => [exam.meta.id, exam]),
);

export function getBankExamById(id: string): Exam | undefined {
  return EXAM_BY_ID.get(id);
}

export interface SampleFilePair {
  examFile: UploadedFileInfo;
  answerKeyFile: UploadedFileInfo;
}

export const SAMPLE_FILES_BY_TYPE: Record<ExamType, SampleFilePair> = {
  thpt: {
    examFile: {
      name: 'De_THPT_01.pdf',
      size: 512_640,
      type: 'application/pdf',
      isSample: true,
    },
    answerKeyFile: {
      name: 'Huong_Dan_Giai_THPT_01.pdf',
      size: 284_160,
      type: 'application/pdf',
      isSample: true,
    },
  },
  tsa: {
    examFile: {
      name: 'De_TSA_01.pdf',
      size: 648_960,
      type: 'application/pdf',
      isSample: true,
    },
    answerKeyFile: {
      name: 'Huong_Dan_Giai_TSA_01.pdf',
      size: 362_496,
      type: 'application/pdf',
      isSample: true,
    },
  },
};

export interface ExamTypeSummary {
  examType: ExamType;
  badge: string;
  title: string;
  organization: string;
  durationMinutes: number;
  questionCount: number;
  officialQuestionCount: number;
  totalPoints: number;
  scoringLabel: string;
  formatHighlights: string[];
}

export const EXAM_TYPE_SUMMARIES: Record<ExamType, ExamTypeSummary> = {
  thpt: {
    examType: 'thpt',
    badge: 'THPT 2025',
    title: 'THPT Quốc gia — Môn Toán',
    organization: 'Bộ GD&ĐT',
    durationMinutes: 90,
    questionCount: THPT_EXAM_01.questions.length,
    officialQuestionCount: THPT_EXAM_01.meta.officialQuestionCount,
    totalPoints: THPT_EXAM_01.meta.totalPoints,
    scoringLabel: 'Thang 10,00đ · Bậc thang Đúng/Sai',
    formatHighlights: [
      'Phần I: 12 câu Trắc nghiệm ABCD (0,25đ/câu = 3,00đ)',
      'Phần II: 4 câu Đúng/Sai 4 ý a–d (bậc thang 0,1 → 1,0đ = 4,00đ)',
      'Phần III: 6 câu Trả lời ngắn (0,50đ/câu = 3,00đ)',
    ],
  },
  tsa: {
    examType: 'tsa',
    badge: 'TSA HUST',
    title: 'TSA — Tư duy Toán học',
    organization: 'ĐHBK Hà Nội (HUST)',
    durationMinutes: 60,
    questionCount: TSA_EXAM_01.questions.length,
    officialQuestionCount: TSA_EXAM_01.meta.officialQuestionCount,
    totalPoints: TSA_EXAM_01.meta.totalPoints,
    scoringLabel: 'Thang 40,00đ · Chấm All-or-Nothing',
    formatHighlights: [
      'Chuẩn thật 40 câu × 1,00đ trong 60 phút cố định',
      'Đủ các dạng thi máy: ABCD, Chọn nhiều, Đúng/Sai 2–4 ý, Điền đáp số 1–2 ô, Kéo thả ô trống',
      'Đúng toàn bộ các ý trong câu mới đạt trọn 1,00 điểm',
    ],
  },
};
