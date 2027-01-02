import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ALL_BANK_EXAMS, THPT_EXAM_01, TSA_EXAM_01 } from '../data/exams';
import { CommandPalette } from './CommandPalette';
import { Header } from './Header';
import { PracticeHubScreen } from './PracticeHubScreen';
import { UploadScreen } from './UploadScreen';

const HIDDEN_STATIC_INFO = [
  '22 câu',
  '90 phút',
  '40 câu',
  '60 phút',
  '12 ABCD',
  '4 Đúng/Sai',
  '6 Trả lời ngắn',
  'Quy chế THPT',
  'Quy chế TSA',
  'hình/bảng',
] as const;

const NEW_THPT_LABELS = [
  'Sở GD&ĐT TP. Hồ Chí Minh',
  'Sở GD&ĐT Hải Phòng',
  'Sở GD&ĐT Bắc Ninh',
] as const;

const NEW_TSA_LABELS = [
  'Đợt 1 – Kíp 3',
  'Đợt 1 – Kíp 1',
  'Đợt 1 – Kíp 2',
] as const;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&middot;|&#183;/g, '·')
    .replace(/\s+/g, ' ')
    .trim();
}

function assertNoHiddenStaticInfo(html: string) {
  const plain = stripHtml(html);
  for (const forbidden of HIDDEN_STATIC_INFO) {
    expect(html).not.toContain(forbidden);
    expect(plain).not.toContain(forbidden);
  }
}

const noop = () => {};

describe('UI Simplification & 16-Exam Bank Acceptance', () => {
  it('renders PracticeHubScreen for THPT and TSA with newly added exams and without hidden static info', () => {
    const thptHtml = renderToStaticMarkup(
      createElement(PracticeHubScreen, {
        activeTrack: 'thpt',
        onChangeTrack: noop,
        history: {},
        onStartExam: noop,
        onClearHistory: noop,
        onSwitchToUpload: noop,
      }),
    );
    const thptPlain = stripHtml(thptHtml);
    expect(thptPlain).toContain('8/50');
    for (const label of NEW_THPT_LABELS) {
      expect(thptPlain).toContain(label);
    }
    assertNoHiddenStaticInfo(thptHtml);

    const tsaHtml = renderToStaticMarkup(
      createElement(PracticeHubScreen, {
        activeTrack: 'tsa',
        onChangeTrack: noop,
        history: {},
        onStartExam: noop,
        onClearHistory: noop,
        onSwitchToUpload: noop,
      }),
    );
    const tsaPlain = stripHtml(tsaHtml);
    expect(tsaPlain).toContain('8/50');
    for (const label of NEW_TSA_LABELS) {
      expect(tsaPlain).toContain(label);
    }
    assertNoHiddenStaticInfo(tsaHtml);
  });

  it('renders UploadScreen for THPT and TSA without hidden static info', () => {
    for (const examType of ['thpt', 'tsa'] as const) {
      const html = renderToStaticMarkup(
        createElement(UploadScreen, {
          examType,
          examFile: null,
          answerKeyFile: null,
          detectionResult: null,
          onSelectExamType: noop,
          onSelectExamFile: noop,
          onSelectAnswerKeyFile: noop,
          onDismissDetection: noop,
          onFillSampleFiles: noop,
          onStartExam: noop,
          onQuickStartDemo: noop,
          onOpenPracticeHub: noop,
        }),
      );
      const plain = stripHtml(html);
      expect(plain).toContain('8 đề THPT + 8 đề TSA');
      assertNoHiddenStaticInfo(html);
    }
  });

  it('renders non-exam Header without hidden static info and preserves live mode badge during active exam', () => {
    for (const screen of ['upload', 'practice'] as const) {
      for (const examType of ['thpt', 'tsa'] as const) {
        const html = renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen,
            examOrigin: 'practice',
            examType,
            durationMinutes: examType === 'tsa' ? 60 : 90,
            examTitle: examType === 'tsa' ? TSA_EXAM_01.meta.title : THPT_EXAM_01.meta.title,
            examFile: null,
            answerKeyFile: null,
            onSwitchWorkspace: noop,
            onRequestBackToOrigin: noop,
          }),
        );
        assertNoHiddenStaticInfo(html);
      }
    }

    const thptExamHeader = renderToStaticMarkup(
      createElement(Header, {
        theme: 'light',
        onToggleTheme: noop,
        screen: 'exam',
        examOrigin: 'practice',
        examType: 'thpt',
        durationMinutes: 90,
        examTitle: THPT_EXAM_01.meta.title,
        examFile: null,
        answerKeyFile: null,
        onSwitchWorkspace: noop,
        onRequestBackToOrigin: noop,
      }),
    );
    expect(stripHtml(thptExamHeader)).toMatch(/THPT(?:\s+2025)?\s*·\s*90p/);

    const tsaExamHeader = renderToStaticMarkup(
      createElement(Header, {
        theme: 'light',
        onToggleTheme: noop,
        screen: 'exam',
        examOrigin: 'practice',
        examType: 'tsa',
        durationMinutes: 60,
        examTitle: TSA_EXAM_01.meta.title,
        examFile: null,
        answerKeyFile: null,
        onSwitchWorkspace: noop,
        onRequestBackToOrigin: noop,
      }),
    );
    expect(stripHtml(tsaExamHeader)).toMatch(/TSA(?:\s+HUST)?\s*·\s*60p/);
  });

  it('renders open CommandPalette with all 16 bank exams and without hidden static info', () => {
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

    for (const label of [...NEW_THPT_LABELS, ...NEW_TSA_LABELS]) {
      expect(plain).toContain(label);
    }
    for (const exam of ALL_BANK_EXAMS) {
      expect(plain).toContain(exam.meta.title);
    }
    assertNoHiddenStaticInfo(html);
  });
});
