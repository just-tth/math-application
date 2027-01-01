import { describe, expect, it } from 'vitest';
import type { UploadedFileInfo } from '../types/exam';
import {
  detectExamTypeFromFileName,
  detectExamTypeFromFiles,
  detectExamTypeFromText,
  foldVietnamese,
  isTextInspectableFile,
} from './examDetector';

describe('foldVietnamese & isTextInspectableFile', () => {
  it('folds Vietnamese diacritics including đ/Đ accurately', () => {
    expect(foldVietnamese('Đề thi Đánh Giá Tư Duy Bách Khoa')).toBe(
      'de thi danh gia tu duy bach khoa',
    );
    expect(foldVietnamese('Đề Tốt Nghiệp THPT Quốc Gia 2025')).toBe(
      'de tot nghiep thpt quoc gia 2025',
    );
  });

  it('identifies inspectable text files within size limits', () => {
    expect(isTextInspectableFile({ name: 'exam.json', size: 1024 })).toBe(true);
    expect(isTextInspectableFile({ name: 'exam.txt', size: 2048 })).toBe(true);
    expect(isTextInspectableFile({ name: 'exam.tex', size: 2048 })).toBe(true);
    expect(isTextInspectableFile({ name: 'exam.md', size: 2048 })).toBe(true);
    expect(isTextInspectableFile({ name: 'exam.pdf', size: 2048 })).toBe(false);
    expect(isTextInspectableFile({ name: 'exam.docx', size: 2048 })).toBe(false);
    expect(
      isTextInspectableFile({ name: 'huge.txt', size: 300 * 1024 }),
    ).toBe(false);
  });
});

describe('detectExamTypeFromFileName', () => {
  it('detects TSA from accented and unaccented file names', () => {
    expect(
      detectExamTypeFromFileName('De_Thi_TSA_Toan_2026.pdf').detectedType,
    ).toBe('tsa');
    expect(
      detectExamTypeFromFileName('Đề Đánh giá Tư duy Toán học Bách Khoa.pdf')
        .detectedType,
    ).toBe('tsa');
    expect(
      detectExamTypeFromFileName('HUST-DGTD-2026.docx').detectedType,
    ).toBe('tsa');
  });

  it('detects THPT from accented and unaccented file names', () => {
    expect(
      detectExamTypeFromFileName('De_Thi_Thu_THPT_Toan_2025.pdf').detectedType,
    ).toBe('thpt');
    expect(
      detectExamTypeFromFileName('Đề tốt nghiệp Quốc gia môn Toán.docx')
        .detectedType,
    ).toBe('thpt');
    expect(
      detectExamTypeFromFileName('Bo_GD_De_Minh_Hoa_2025.pdf').detectedType,
    ).toBe('thpt');
  });

  it('returns none for neutral or conflicting filenames', () => {
    expect(detectExamTypeFromFileName('de_toan_so_1.pdf')).toEqual({
      detectedType: null,
      confidence: 'none',
      reason: '',
    });
    expect(
      detectExamTypeFromFileName('so_sanh_thpt_va_tsa.pdf').detectedType,
    ).toBeNull();
  });
});

describe('detectExamTypeFromText', () => {
  it('detects examType directly from JSON payloads', () => {
    const tsaJson = JSON.stringify({ meta: { examType: 'tsa' }, questions: [] });
    const resTsa = detectExamTypeFromText(tsaJson, 'de.json');
    expect(resTsa.detectedType).toBe('tsa');
    expect(resTsa.confidence).toBe('high');

    const thptJson = JSON.stringify({ examType: 'thpt' });
    const resThpt = detectExamTypeFromText(thptJson, 'de.json');
    expect(resThpt.detectedType).toBe('thpt');
    expect(resThpt.confidence).toBe('high');
  });

  it('detects TSA vs THPT from plain Vietnamese exam text', () => {
    const tsaText =
      'Bài thi Đánh giá Tư duy (TSA) - ĐHBK Hà Nội. Phần Tư duy Toán học. Thời gian: 60 phút. Dạng kéo thả và chọn nhiều đáp án.';
    expect(detectExamTypeFromText(tsaText).detectedType).toBe('tsa');

    const thptText =
      'KỲ THI TỐT NGHIỆP THPT NĂM 2025 - BỘ GD&ĐT. Thời gian làm bài: 90 phút. Phần I. Trắc nghiệm... Phần II. Đúng/Sai... Phần III. Trả lời ngắn...';
    expect(detectExamTypeFromText(thptText).detectedType).toBe('thpt');
  });

  it('returns none for generic math text with no exam-type signal', () => {
    expect(
      detectExamTypeFromText('Cho hàm số y = x^3 - 3x + 2. Tìm cực trị.')
        .detectedType,
    ).toBeNull();
  });
});

describe('detectExamTypeFromFiles', () => {
  const sampleThptKey: UploadedFileInfo = {
    name: 'Dap_An_THPT_Toan_2025.docx',
    size: 1000,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    isSample: true,
  };

  it('prioritizes a newly dropped user file over an existing opposite sample file', () => {
    const droppedTsa: UploadedFileInfo = {
      name: 'De_TSA_2026.pdf',
      size: 50000,
      type: 'application/pdf',
    };
    const result = detectExamTypeFromFiles(droppedTsa, sampleThptKey);
    expect(result.detectedType).toBe('tsa');
    expect(result.confidence).toBe('high');
  });

  it('prefers text content inspection when filenames are neutral', () => {
    const neutralFile: UploadedFileInfo = {
      name: 'bai_thi_1.json',
      size: 400,
      type: 'application/json',
    };
    const result = detectExamTypeFromFiles(neutralFile, null, {
      examText: JSON.stringify({ examType: 'tsa' }),
    });
    expect(result.detectedType).toBe('tsa');
    expect(result.confidence).toBe('high');
  });
});
