import type { Exam } from '../../src/types/exam';
import type { ExamCatalog } from '../toan-thpt';
import catalogData from './catalog.json';
import { TSA_EXAM_01 } from './tsa01';
import { TSA_EXAM_02 } from './tsa02';
import { TSA_EXAM_03 } from './tsa03';
import { TSA_EXAM_04 } from './tsa04';
import { TSA_EXAM_05 } from './tsa05';
import { TSA_EXAM_06 } from './tsa06';
import { TSA_EXAM_07 } from './tsa07';
import { TSA_EXAM_08 } from './tsa08';

export {
  TSA_EXAM_01,
  TSA_EXAM_02,
  TSA_EXAM_03,
  TSA_EXAM_04,
  TSA_EXAM_05,
  TSA_EXAM_06,
  TSA_EXAM_07,
  TSA_EXAM_08,
};

export const TSA_EXAM_BANK: Exam[] = [
  TSA_EXAM_01,
  TSA_EXAM_02,
  TSA_EXAM_03,
  TSA_EXAM_04,
  TSA_EXAM_05,
  TSA_EXAM_06,
  TSA_EXAM_07,
  TSA_EXAM_08,
];

export const TSA_CATALOG: ExamCatalog = catalogData as ExamCatalog;
