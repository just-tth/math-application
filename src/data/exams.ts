import type { Exam, ExamType, UploadedFileInfo } from '../types/exam';
import { THPT_EXAM } from './thptExam';
import { TSA_EXAM } from './tsaExam';

export { THPT_EXAM } from './thptExam';
export { TSA_EXAM } from './tsaExam';

export const EXAMS_BY_TYPE: Record<ExamType, Exam> = {
  thpt: THPT_EXAM,
  tsa: TSA_EXAM,
};

export interface SampleFilePair {
  examFile: UploadedFileInfo;
  answerKeyFile: UploadedFileInfo;
}

export const SAMPLE_FILES_BY_TYPE: Record<ExamType, SampleFilePair> = {
  thpt: {
    examFile: {
      name: 'De_Thi_Thu_THPT_Toan_2025_Ma0101.pdf',
      size: 512_640,
      type: 'application/pdf',
      isSample: true,
    },
    answerKeyFile: {
      name: 'Dap_An_THPT_Toan_2025_Ma0101.docx',
      size: 164_800,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      isSample: true,
    },
  },
  tsa: {
    examFile: {
      name: 'De_Thi_Thu_TSA_Tu_Duy_Toan_HUST_2026.pdf',
      size: 628_224,
      type: 'application/pdf',
      isSample: true,
    },
    answerKeyFile: {
      name: 'Dap_An_TSA_Tu_Duy_Toan_HUST_2026.docx',
      size: 188_416,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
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
    questionCount: THPT_EXAM.questions.length,
    officialQuestionCount: THPT_EXAM.meta.officialQuestionCount,
    totalPoints: THPT_EXAM.meta.totalPoints,
    scoringLabel: 'Thang 10,00đ · Bậc thang Đúng/Sai',
    formatHighlights: [
      'Phần I: 12 câu ABCD (0,25đ/câu)',
      'Phần II: 4 câu Đúng/Sai 4 ý (bậc thang 0,1 → 1,0đ)',
      'Phần III: 6 câu Trả lời ngắn (0,50đ/câu)',
    ],
  },
  tsa: {
    examType: 'tsa',
    badge: 'TSA HUST',
    title: 'TSA — Tư duy Toán học',
    organization: 'ĐHBK Hà Nội (HUST)',
    durationMinutes: 60,
    questionCount: TSA_EXAM.questions.length,
    officialQuestionCount: TSA_EXAM.meta.officialQuestionCount,
    totalPoints: TSA_EXAM.meta.totalPoints,
    scoringLabel: 'Thang 40,00đ · Chấm All-or-Nothing',
    formatHighlights: [
      'Đủ 5 dạng thi máy: ABCD, Chọn nhiều, Đúng/Sai, Trả lời ngắn, Kéo thả',
      'Đề mẫu tinh gọn 20 câu × 2,00đ (chuẩn thật 40 câu / 60 phút)',
      'Đúng toàn bộ các ý trong câu mới đạt trọn điểm',
    ],
  },
};
