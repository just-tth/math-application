import type { Exam } from '../../src/types/exam';
import catalogData from './catalog.json';
import { THPT_EXAM_01 } from './thpt01';
import { THPT_EXAM_02 } from './thpt02';
import { THPT_EXAM_03 } from './thpt03';
import { THPT_EXAM_04 } from './thpt04';
import { THPT_EXAM_05 } from './thpt05';
import { THPT_EXAM_06 } from './thpt06';
import { THPT_EXAM_07 } from './thpt07';
import { THPT_EXAM_08 } from './thpt08';

export {
  THPT_EXAM_01,
  THPT_EXAM_02,
  THPT_EXAM_03,
  THPT_EXAM_04,
  THPT_EXAM_05,
  THPT_EXAM_06,
  THPT_EXAM_07,
  THPT_EXAM_08,
};

export const THPT_EXAM_BANK: Exam[] = [
  THPT_EXAM_01,
  THPT_EXAM_02,
  THPT_EXAM_03,
  THPT_EXAM_04,
  THPT_EXAM_05,
  THPT_EXAM_06,
  THPT_EXAM_07,
  THPT_EXAM_08,
];

export interface CatalogItem {
  id: string;
  setNumber: number;
  code: string;
  title: string;
  examType: 'thpt' | 'tsa';
  questionCount: number;
  durationMinutes: number;
  totalPoints: number;
  sourcePdfName: string;
  answerPdfName: string | null;
  examSizeBytes: number;
  answerSizeBytes: number;
  status: 'ready' | 'queued';
}

export interface ExamCatalog {
  source: string;
  totalSets: number;
  readySets: number;
  items: CatalogItem[];
}

export const THPT_CATALOG: ExamCatalog = catalogData as ExamCatalog;
