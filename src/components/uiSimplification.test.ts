import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  ALL_BANK_EXAMS,
  THPT_EXAM_01,
  TSA_EXAM_01,
  getMinimalExamTitle,
  getMinimalSetLabel,
} from '../data/exams';
import { CommandPalette } from './CommandPalette';
import { Header } from './Header';
import { PracticeHubScreen } from './PracticeHubScreen';
import { UploadScreen } from './UploadScreen';

const FORBIDDEN_CLUTTER = [
  '2025',
  '2026',
  '.pdf',
  'De_THPT_',
  'De_TSA_',
  'Mã 100',
  'Mã đề',
  'TSA-2026',
  'Bộ GD&ĐT',
  'ĐHBK',
  'HUST',
  'Sở GD&ĐT',
  'Đợt 1',
  'kho-de/',
  '8/50',
  '22 câu',
  '90 phút',
  '40 câu',
  '60 phút',
  '12 ABCD',
  '4 Đúng/Sai',
  '6 Trả lời ngắn',
  'Quy chế',
  'hình/bảng',
  'Dạy Thêm',
] as const;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&middot;|&#183;/g, '·')
    .replace(/\s+/g, ' ')
    .trim();
}

function assertMinimalUi(html: string) {
  const plain = stripHtml(html);
  for (const forbidden of FORBIDDEN_CLUTTER) {
    expect(plain).not.toContain(forbidden);
  }
}

const noop = () => {};

describe('Ultra-Minimal UI & 16-Exam Bank Acceptance', () => {
  it('renders PracticeHubScreen with only exam number + room label and zero year/code/pdf clutter', () => {
    for (const activeTrack of ['thpt', 'tsa'] as const) {
      const html = renderToStaticMarkup(
        createElement(PracticeHubScreen, {
          activeTrack,
          onChangeTrack: noop,
          history: {},
          onStartExam: noop,
          onClearHistory: noop,
        }),
      );
      const plain = stripHtml(html);
      const expectedRoom =
        activeTrack === 'tsa' ? 'Phòng luyện TSA' : 'Phòng luyện THPT';
      expect(plain).toContain(expectedRoom);
      for (let i = 1; i <= 8; i++) {
        expect(plain).toContain(`Đề số ${String(i).padStart(2, '0')}`);
      }
      assertMinimalUi(html);
    }
  });

  it('renders UploadScreen cleanly without years, exam codes, or .pdf sample filenames', () => {
    for (const examType of ['thpt', 'tsa'] as const) {
      const html = renderToStaticMarkup(
        createElement(UploadScreen, {
          examType,
          examFile: {
            name: 'De_THPT_01.pdf',
            size: 1024,
            type: 'application/pdf',
            isSample: true,
          },
          answerKeyFile: {
            name: 'Huong_Dan_Giai_THPT_01.pdf',
            size: 1024,
            type: 'application/pdf',
            isSample: true,
          },
          detectionResult: null,
          onSelectExamType: noop,
          onSelectExamFile: noop,
          onSelectAnswerKeyFile: noop,
          onDismissDetection: noop,
          onFillSampleFiles: noop,
          onStartExam: noop,
          onQuickStartDemo: noop,
        }),
      );
      assertMinimalUi(html);
    }
  });

  it('renders Header cleanly across all screens without years, codes, or duration clutter', () => {
    for (const screen of ['upload', 'practice', 'exam', 'review'] as const) {
      for (const examType of ['thpt', 'tsa'] as const) {
        const exam = examType === 'tsa' ? TSA_EXAM_01 : THPT_EXAM_01;
        const html = renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen,
            examOrigin: 'practice',
            examType,
            examTitle: getMinimalExamTitle(exam),
            onSwitchWorkspace: noop,
            onRequestBackToOrigin: noop,
          }),
        );
        assertMinimalUi(html);
        if (screen === 'exam' || screen === 'review') {
          expect(stripHtml(html)).toContain(getMinimalExamTitle(exam));
        }
      }
    }
  });

  it('renders CommandPalette with minimal titles for all 16 bank exams', () => {
    const html = renderToStaticMarkup(
      createElement(CommandPalette, {
        isOpen: true,
        onClose: noop,
        theme: 'light',
        screen: 'practice',
        activeExam: THPT_EXAM_01,
        allBankExams: ALL_BANK_EXAMS,
        onSwitchWorkspace: noop,
        onLaunchBankExam: noop,
        onJumpToQuestion: noop,
        onToggleTheme: noop,
        onToggleScratchpad: noop,
      }),
    );
    const plain = stripHtml(html);

    for (const exam of ALL_BANK_EXAMS) {
      expect(plain).toContain(getMinimalExamTitle(exam));
      expect(plain).toContain(getMinimalSetLabel(exam));
    }
    assertMinimalUi(html);
  });
});
