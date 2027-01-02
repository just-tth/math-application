import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import {
  ALL_BANK_EXAMS,
  THPT_EXAM_01,
  TSA_EXAM_01,
  getMinimalExamTitle,
  getMinimalSetLabel,
} from '../data/exams';
import { CommandPalette } from './CommandPalette';
import { Header } from './Header';
import { HomeScreen } from './HomeScreen';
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
      for (const hasFullAccess of [false, true] as const) {
        const html = renderToStaticMarkup(
          createElement(PracticeHubScreen, {
            activeTrack,
            onChangeTrack: noop,
            history: {},
            hasFullAccess,
            onStartExam: noop,
            onRequestAuth: noop,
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
    }
  });

  it('locks Đề số 02–08 for guests (hasFullAccess=false) and unlocks all 8 per track for approved users', () => {
    for (const activeTrack of ['thpt', 'tsa'] as const) {
      const guestHtml = renderToStaticMarkup(
        createElement(PracticeHubScreen, {
          activeTrack,
          onChangeTrack: noop,
          history: {},
          hasFullAccess: false,
          onStartExam: noop,
          onRequestAuth: noop,
          onClearHistory: noop,
        }),
      );
      const guestPlain = stripHtml(guestHtml);
      expect(guestPlain).toContain('Chế độ Demo');
      expect(guestPlain).toContain('Làm bài');
      expect(guestPlain).toContain('Đã khóa');
      expect(guestPlain).toContain('Đăng nhập để mở');
      // Exactly 1 unlocked CTA ("Làm bài") for Đề số 01 and 7 locked CTAs ("Đăng nhập để mở") for Đề số 02..08
      expect(guestPlain.match(/Làm bài/g)?.length).toBe(1);
      expect(guestHtml.match(/Đăng nhập để mở<\/button>/g)?.length).toBe(7);
      expect(guestHtml.match(/Đã khóa/g)?.length).toBe(7);
      assertMinimalUi(guestHtml);

      const authHtml = renderToStaticMarkup(
        createElement(PracticeHubScreen, {
          activeTrack,
          onChangeTrack: noop,
          history: {},
          hasFullAccess: true,
          onStartExam: noop,
          onRequestAuth: noop,
          onClearHistory: noop,
        }),
      );
      const authPlain = stripHtml(authHtml);
      expect(authPlain).not.toContain('Chế độ Demo');
      expect(authPlain).not.toContain('Đã khóa');
      expect(authPlain).not.toContain('Đăng nhập để mở');
      expect(authHtml.match(/Làm bài/g)?.length).toBe(8);
      assertMinimalUi(authHtml);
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

  it('renders Header cleanly across all screens and enforces auth/role visibility for Nạp đề, Quản lý lớp, and mid-exam auth controls', () => {
    for (const screen of [
      'home',
      'practice',
      'upload',
      'admin',
      'exam',
      'review',
    ] as const) {
      for (const examType of ['thpt', 'tsa'] as const) {
        const exam = examType === 'tsa' ? TSA_EXAM_01 : THPT_EXAM_01;
        const guestHtml = renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen,
            examOrigin: 'practice',
            examType,
            examTitle: getMinimalExamTitle(exam),
            isAuthenticated: false,
            isTeacher: false,
            onOpenHome: noop,
            onOpenPractice: noop,
            onOpenUpload: noop,
            onOpenAdmin: noop,
            onOpenAuth: noop,
            onLogout: noop,
            onRequestBackToOrigin: noop,
          }),
        );
        const guestPlain = stripHtml(guestHtml);
        assertMinimalUi(guestHtml);
        if (screen === 'exam' || screen === 'review') {
          expect(guestPlain).toContain(getMinimalExamTitle(exam));
          expect(guestPlain).not.toContain('Đăng nhập / Đăng ký');
          expect(guestPlain).not.toContain('Đăng xuất');
          expect(guestPlain).not.toContain('Nạp đề');
        } else {
          expect(guestPlain).not.toContain('Nạp đề');
          expect(guestPlain).not.toContain('Quản lý lớp');
          expect(guestPlain).toContain('Đăng nhập / Đăng ký');
        }

        const studentHtml = renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen,
            examOrigin: 'practice',
            examType,
            examTitle: getMinimalExamTitle(exam),
            isAuthenticated: true,
            isTeacher: false,
            userName: 'Nguyễn Văn An',
            userRoleLabel: 'Lớp 12A1',
            onOpenHome: noop,
            onOpenPractice: noop,
            onOpenUpload: noop,
            onOpenAdmin: noop,
            onOpenAuth: noop,
            onLogout: noop,
            onRequestBackToOrigin: noop,
          }),
        );
        const studentPlain = stripHtml(studentHtml);
        assertMinimalUi(studentHtml);
        if (screen === 'exam' || screen === 'review') {
          expect(studentPlain).not.toContain('Đăng xuất');
          expect(studentPlain).not.toContain('Đăng nhập / Đăng ký');
          if (screen === 'exam' || screen === 'review') {
            // Back button shows "Phòng luyện" when examOrigin === 'practice'
            expect(studentPlain).not.toContain('Nạp đề');
          }
        } else {
          expect(studentPlain).toContain('Nạp đề');
          expect(studentPlain).not.toContain('Quản lý lớp');
          expect(studentPlain).toContain('Nguyễn Văn An');
          expect(studentPlain).toContain('Lớp 12A1');
          expect(studentPlain).toContain('Đăng xuất');
        }

        const teacherHtml = renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen,
            examOrigin: 'practice',
            examType,
            examTitle: getMinimalExamTitle(exam),
            isAuthenticated: true,
            isTeacher: true,
            userName: 'Thầy Nguyễn Minh Hưng',
            userRoleLabel: 'Giáo viên',
            onOpenHome: noop,
            onOpenPractice: noop,
            onOpenUpload: noop,
            onOpenAdmin: noop,
            onOpenAuth: noop,
            onLogout: noop,
            onRequestBackToOrigin: noop,
          }),
        );
        const teacherPlain = stripHtml(teacherHtml);
        assertMinimalUi(teacherHtml);
        if (screen !== 'exam' && screen !== 'review') {
          expect(teacherPlain).toContain('Quản lý lớp');
          expect(teacherPlain).toContain('Nạp đề');
          expect(teacherPlain).toContain('Giáo viên');
        }
      }
    }
  });

  it('renders CommandPalette with minimal titles for all 16 bank exams and role-gated navigation', () => {
    const guestHtml = renderToStaticMarkup(
      createElement(CommandPalette, {
        isOpen: true,
        onClose: noop,
        theme: 'light',
        screen: 'practice',
        activeExam: THPT_EXAM_01,
        allBankExams: ALL_BANK_EXAMS,
        isAuthenticated: false,
        isTeacher: false,
        onOpenAuth: noop,
        onNavigateHome: noop,
        onNavigateAdmin: noop,
        onSwitchWorkspace: noop,
        onLaunchBankExam: noop,
        onJumpToQuestion: noop,
        onToggleTheme: noop,
        onToggleScratchpad: noop,
      }),
    );
    const guestPlain = stripHtml(guestHtml);
    expect(guestPlain).toContain('Trang chủ');
    expect(guestPlain).not.toContain('Nạp đề từ file');
    expect(guestPlain).not.toContain('Quản lý lớp');
    for (const exam of ALL_BANK_EXAMS) {
      expect(guestPlain).toContain(getMinimalExamTitle(exam));
      expect(guestPlain).toContain(getMinimalSetLabel(exam));
    }
    assertMinimalUi(guestHtml);

    const teacherHtml = renderToStaticMarkup(
      createElement(CommandPalette, {
        isOpen: true,
        onClose: noop,
        theme: 'light',
        screen: 'practice',
        activeExam: THPT_EXAM_01,
        allBankExams: ALL_BANK_EXAMS,
        isAuthenticated: true,
        isTeacher: true,
        onOpenAuth: noop,
        onNavigateHome: noop,
        onNavigateAdmin: noop,
        onSwitchWorkspace: noop,
        onLaunchBankExam: noop,
        onJumpToQuestion: noop,
        onToggleTheme: noop,
        onToggleScratchpad: noop,
      }),
    );
    const teacherPlain = stripHtml(teacherHtml);
    expect(teacherPlain).toContain('Trang chủ');
    expect(teacherPlain).toContain('Nạp đề từ file');
    expect(teacherPlain).toContain('Quản lý lớp');
    assertMinimalUi(teacherHtml);
  });

  it('renders HomeScreen without any FORBIDDEN_CLUTTER tokens', () => {
    const html = renderToStaticMarkup(
      createElement(AuthProvider, {
        initialUser: null,
        children: createElement(HomeScreen, {
          onTryDemo: noop,
          onOpenPractice: noop,
          onOpenAuth: noop,
          onOpenAdmin: noop,
        }),
      }),
    );
    assertMinimalUi(html);
  });
});
