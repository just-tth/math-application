import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthModal } from './components/AuthModal';
import { CommandPalette } from './components/CommandPalette';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { PracticeHubScreen } from './components/PracticeHubScreen';
import { TeacherAdminScreen } from './components/TeacherAdminScreen';
import { AuthProvider } from './contexts/AuthContext';
import {
  ALL_BANK_EXAMS,
  THPT_EXAM_01,
  TSA_EXAM_01,
  getMinimalExamTitle,
} from './data/exams';
import { TEACHER_PROFILE } from './data/teacherProfile';
import {
  AUTH_SESSION_STORAGE_KEY,
  LocalStorageAuthRepository,
  normalizeContact,
} from './services/localAuthRepository';
import type { PublicUser } from './types/auth';
import {
  PRACTICE_HISTORY_STORAGE_KEY,
  clearPracticeHistory,
  getPracticeStorageKey,
  loadPracticeHistory,
  recordPracticeAttempt,
} from './utils/practiceStorage';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const mockStorage = new MemoryStorage();
const noop = () => {};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&middot;|&#183;/g, '·')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('Gate 2 Empirical Edge-Case & Regression Probes', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      configurable: true,
      writable: true,
    });
    mockStorage.clear();
  });

  describe('1. Invite code boundary & validation-ordering probes', () => {
    it('accepts whitespace/lowercase invite code " chuyenbg-01 ", marks used, and blocks reuse', async () => {
      const repo = new LocalStorageAuthRepository();

      const reg = await repo.register({
        fullName: 'Nguyễn Minh Khôi',
        contact: '0911 222 333',
        className: '12A1',
        password: 'password1',
        inviteCode: ' chuyenbg-01 ',
      });

      expect(reg.ok).toBe(true);
      if (!reg.ok) return;
      expect(reg.sessionCreated).toBe(true);
      expect(reg.user.status).toBe('approved');
      expect(reg.user.approvedByInviteCode).toBe('CHUYENBG-01');

      await repo.logout();

      // Reuse attempt with different casing/whitespace must fail
      const reuse = await repo.register({
        fullName: 'Lê Thu Hà',
        contact: '0911 222 444',
        className: '12A2',
        password: 'password1',
        inviteCode: '  ChUyEnBg-01  ',
      });
      expect(reuse.ok).toBe(false);
      if (!reuse.ok) {
        expect(reuse.code).toBe('INVALID_INVITE_CODE');
      }
      expect(await repo.getCurrentUser()).toBeNull();
    });

    it('treats whitespace-only invite code as omitted (pending) without burning seeded codes', async () => {
      const repo = new LocalStorageAuthRepository();

      const pendingReg = await repo.register({
        fullName: 'Vũ Anh Tuấn',
        contact: 'tuanvu@mathexam.vn',
        className: '12A5',
        password: 'password1',
        inviteCode: '   ',
      });
      expect(pendingReg.ok).toBe(true);
      if (!pendingReg.ok) return;
      expect(pendingReg.sessionCreated).toBe(false);
      expect(pendingReg.user.status).toBe('pending');

      // Seeded CHUYENBG-01 remains unused
      const codeReg = await repo.register({
        fullName: 'Hoàng Lan',
        contact: 'lanhoang@mathexam.vn',
        className: '12A5',
        password: 'password1',
        inviteCode: 'CHUYENBG-01',
      });
      expect(codeReg.ok).toBe(true);
      if (!codeReg.ok) return;
      expect(codeReg.sessionCreated).toBe(true);
      expect(codeReg.user.status).toBe('approved');
    });

    it('never burns unused invite codes on empty/punctuation fields or duplicate contacts', async () => {
      const repo = new LocalStorageAuthRepository();

      const invalidPayloads = [
        {
          fullName: '   ',
          contact: '0901111222',
          className: '12A1',
          password: 'password1',
          inviteCode: 'CHUYENBG-01',
        },
        {
          fullName: 'Học Sinh',
          contact: '...',
          className: '12A1',
          password: 'password1',
          inviteCode: 'CHUYENBG-01',
        },
        {
          fullName: 'Học Sinh',
          contact: '--- ---',
          className: '12A1',
          password: 'password1',
          inviteCode: 'CHUYENBG-01',
        },
        {
          fullName: 'Học Sinh',
          contact: '0901111222',
          className: '   ',
          password: 'password1',
          inviteCode: 'CHUYENBG-01',
        },
      ];

      for (const payload of invalidPayloads) {
        const res = await repo.register(payload);
        expect(res.ok).toBe(false);
        if (!res.ok) {
          expect(res.code).toBe('VALIDATION_ERROR');
        }
      }

      // Register a phone number first (without invite code)
      await repo.register({
        fullName: 'Người Dùng Đầu',
        contact: '0977 888 999',
        className: '12A1',
        password: 'password1',
      });

      // Duplicate phone with dots/hyphens & valid invite code must fail without burning TOANLOP-02
      const dupPhone = await repo.register({
        fullName: 'Người Trùng SĐT',
        contact: '0977.888-999',
        className: '12A2',
        password: 'password1',
        inviteCode: 'TOANLOP-02',
      });
      expect(dupPhone.ok).toBe(false);
      if (!dupPhone.ok) {
        expect(dupPhone.code).toBe('DUPLICATE_CONTACT');
      }

      // Duplicate uppercase email with valid invite code must fail without burning CHUYENBG-01
      const dupEmail = await repo.register({
        fullName: 'Người Trùng Email',
        contact: '  THAYHUNG@MATHEXAM.VN  ',
        className: '12A2',
        password: 'password1',
        inviteCode: 'CHUYENBG-01',
      });
      expect(dupEmail.ok).toBe(false);
      if (!dupEmail.ok) {
        expect(dupEmail.code).toBe('DUPLICATE_CONTACT');
      }

      // Both CHUYENBG-01 and TOANLOP-02 are still unburned and usable
      const useFirst = await repo.register({
        fullName: 'Học Sinh Hợp Lệ 1',
        contact: '0966111222',
        className: '12A1',
        password: 'password1',
        inviteCode: 'CHUYENBG-01',
      });
      expect(useFirst.ok).toBe(true);
      await repo.logout();

      const useSecond = await repo.register({
        fullName: 'Học Sinh Hợp Lệ 2',
        contact: '0966111333',
        className: '12A2',
        password: 'password1',
        inviteCode: 'TOANLOP-02',
      });
      expect(useSecond.ok).toBe(true);
    });

    it('generates unique invite codes without 2025/2026 clutter under sequential & Promise.all stress', async () => {
      const repo = new LocalStorageAuthRepository();
      await repo.login({
        contact: 'thayhung@mathexam.vn',
        password: 'teacher123',
      });

      const burstResults = await Promise.all(
        Array.from({ length: 40 }, () =>
          repo.generateInviteCode('seed-teacher-1'),
        ),
      );
      const seqResults = [];
      for (let i = 0; i < 80; i += 1) {
        seqResults.push(await repo.generateInviteCode('seed-teacher-1'));
      }

      const allCodes = [...burstResults, ...seqResults].map((res) => {
        expect(res.ok).toBe(true);
        return res.ok ? res.inviteCode.code : '';
      });

      expect(new Set(allCodes).size).toBe(120);
      for (const code of allCodes) {
        expect(code).toMatch(/^TOAN-[A-Z0-9]{4}$/);
        expect(code).not.toContain('2025');
        expect(code).not.toContain('2026');
      }
    });
  });

  describe('2. Phone/email normalization & duplicate detection probes', () => {
    it('normalizes phone punctuation and email casing across register, duplicate detection, and login', async () => {
      expect(normalizeContact('  0912 - 345 . 678  ')).toBe('0912345678');
      expect(normalizeContact('  HocSinh@GMAIL.com ')).toBe(
        'hocsinh@gmail.com',
      );

      const repo = new LocalStorageAuthRepository();

      const phoneReg = await repo.register({
        fullName: 'Phạm Việt Hoàng',
        contact: '0933 444 555',
        className: '12A6',
        password: 'secret',
        inviteCode: 'CHUYENBG-01',
      });
      expect(phoneReg.ok).toBe(true);
      await repo.logout();

      // Duplicate across spaces/dots/hyphens
      for (const variant of ['0933.444.555', '0933-444-555', ' 0933444555 ']) {
        const dup = await repo.register({
          fullName: 'Trùng Số',
          contact: variant,
          className: '12A6',
          password: 'secret',
        });
        expect(dup.ok).toBe(false);
        if (!dup.ok) {
          expect(dup.code).toBe('DUPLICATE_CONTACT');
        }

        const loginRes = await repo.login({
          contact: variant,
          password: 'secret',
        });
        expect(loginRes.ok).toBe(true);
        await repo.logout();
      }

      // Uppercase email registration & lowercase duplicate/login
      const emailReg = await repo.register({
        fullName: 'Nguyễn Thảo Vy',
        contact: '  ThaoVy.12A1@School.EDU.VN  ',
        className: '12A1',
        password: 'secret',
        inviteCode: 'TOANLOP-02',
      });
      expect(emailReg.ok).toBe(true);
      await repo.logout();

      const dupEmail = await repo.register({
        fullName: 'Trùng Email',
        contact: 'thaovy.12a1@school.edu.vn',
        className: '12A1',
        password: 'secret',
      });
      expect(dupEmail.ok).toBe(false);
      if (!dupEmail.ok) {
        expect(dupEmail.code).toBe('DUPLICATE_CONTACT');
      }

      const emailLogin = await repo.login({
        contact: 'THAOVY.12A1@SCHOOL.EDU.VN',
        password: 'secret',
      });
      expect(emailLogin.ok).toBe(true);
    });
  });

  describe('3. State transitions, authorization & session invalidation probes', () => {
    it('blocks pending/rejected/locked logins, invalidates stale sessions, and protects teacher boundaries', async () => {
      const repo = new LocalStorageAuthRepository();

      // Pending login fails & writes no session
      const pendingLogin = await repo.login({
        contact: 'choduyet@mathexam.vn',
        password: 'student123',
      });
      expect(pendingLogin.ok).toBe(false);
      if (!pendingLogin.ok) {
        expect(pendingLogin.code).toBe('PENDING_APPROVAL');
      }
      expect(mockStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();

      // Corrupted session JSON returns null cleanly
      mockStorage.setItem(AUTH_SESSION_STORAGE_KEY, '{corrupt-session');
      expect(repo.getCurrentUserSync()).toBeNull();
      expect(await repo.getCurrentUser()).toBeNull();

      // Approved student cannot access teacher operations
      await repo.login({
        contact: 'hocsinh@mathexam.vn',
        password: 'student123',
      });
      for (const res of [
        await repo.listUsers(),
        await repo.listInviteCodes(),
        await repo.updateUserStatus('seed-student-pending', 'approved'),
        await repo.generateInviteCode('seed-student-approved'),
        await repo.generateInviteCode('seed-teacher-1'),
      ]) {
        expect(res.ok).toBe(false);
        if (!res.ok) {
          expect(res.code).toBe('UNAUTHORIZED');
        }
      }
      await repo.logout();

      // Teacher cannot lock, reject, or demote self; cannot mint invite under another userId
      await repo.login({
        contact: 'thayhung@mathexam.vn',
        password: 'teacher123',
      });
      for (const selfStatus of ['locked', 'rejected', 'pending'] as const) {
        const selfRes = await repo.updateUserStatus('seed-teacher-1', selfStatus);
        expect(selfRes.ok).toBe(false);
        if (!selfRes.ok) {
          expect(selfRes.code).toBe('VALIDATION_ERROR');
        }
      }
      const wrongCreator = await repo.generateInviteCode('seed-student-approved');
      expect(wrongCreator.ok).toBe(false);
      if (!wrongCreator.ok) {
        expect(wrongCreator.code).toBe('UNAUTHORIZED');
      }

      // Lock approved student, verify session invalidation for locked & rejected & missing users
      await repo.updateUserStatus('seed-student-approved', 'locked');
      await repo.logout();

      mockStorage.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify({
          userId: 'seed-student-approved',
          loggedInAt: '2027-01-01T10:00:00.000Z',
        }),
      );
      expect(repo.getCurrentUserSync()).toBeNull();
      expect(mockStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();

      // Also verify rejected user session invalidation
      await repo.login({
        contact: 'thayhung@mathexam.vn',
        password: 'teacher123',
      });
      await repo.updateUserStatus('seed-student-approved', 'rejected');
      await repo.logout();

      mockStorage.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify({
          userId: 'seed-student-approved',
          loggedInAt: '2027-01-01T10:00:00.000Z',
        }),
      );
      expect(await repo.getCurrentUser()).toBeNull();
      expect(mockStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();

      const rejectedLogin = await repo.login({
        contact: 'hocsinh@mathexam.vn',
        password: 'student123',
      });
      expect(rejectedLogin.ok).toBe(false);
      if (!rejectedLogin.ok) {
        expect(rejectedLogin.code).toBe('ACCOUNT_REJECTED');
      }
    });
  });

  describe('4. Practice history per-account isolation & corruption resilience', () => {
    it('isolates guest, user:A, user:B and tolerates fully or partially corrupted JSON', () => {
      const guestAttempt = recordPracticeAttempt(
        {},
        {
          examId: THPT_EXAM_01.meta.id,
          examType: 'thpt',
          earned: 6.0,
          max: 10,
          elapsedSeconds: 1500,
          answeredCount: 15,
          totalQuestions: 22,
          completedAt: '2027-01-02T08:00:00.000Z',
        },
        'guest',
      );

      const userAAttempt = recordPracticeAttempt(
        {},
        {
          examId: THPT_EXAM_01.meta.id,
          examType: 'thpt',
          earned: 9.5,
          max: 10,
          elapsedSeconds: 2000,
          answeredCount: 22,
          totalQuestions: 22,
          completedAt: '2027-01-02T08:05:00.000Z',
        },
        'user:A',
      );

      const userBAttempt = recordPracticeAttempt(
        {},
        {
          examId: TSA_EXAM_01.meta.id,
          examType: 'tsa',
          earned: 35,
          max: 40,
          elapsedSeconds: 2400,
          answeredCount: 40,
          totalQuestions: 40,
          completedAt: '2027-01-02T08:10:00.000Z',
        },
        'user:B',
      );

      // Corrupt guest storage with invalid JSON and non-object JSON
      for (const badJson of ['{corrupt', 'null', '123', '["bad"]']) {
        mockStorage.setItem(getPracticeStorageKey('guest'), badJson);
        expect(loadPracticeHistory('guest')).toEqual({});
        expect(loadPracticeHistory('user:A')).toEqual(userAAttempt);
        expect(loadPracticeHistory('user:B')).toEqual(userBAttempt);
      }

      // Restore guest and test partial entry corruption inside user:A
      mockStorage.setItem(
        getPracticeStorageKey('guest'),
        JSON.stringify(guestAttempt),
      );
      mockStorage.setItem(
        getPracticeStorageKey('user:A'),
        JSON.stringify({
          ...userAAttempt,
          'corrupt-exam': { attempts: 'nan', bestScore: null },
          'negative-attempts': {
            attempts: -1,
            bestScore: 5,
            lastScore: 5,
            maxScore: 10,
            lastElapsedSeconds: 100,
            lastCompletedAt: '2027-01-02T00:00:00.000Z',
          },
        }),
      );

      expect(loadPracticeHistory('user:A')).toEqual(userAAttempt);
      expect(loadPracticeHistory('guest')).toEqual(guestAttempt);
      expect(loadPracticeHistory('user:B')).toEqual(userBAttempt);
      expect(mockStorage.getItem(PRACTICE_HISTORY_STORAGE_KEY)).toBeNull();

      clearPracticeHistory('user:A');
      expect(loadPracticeHistory('user:A')).toEqual({});
      expect(loadPracticeHistory('guest')).toEqual(guestAttempt);
      expect(loadPracticeHistory('user:B')).toEqual(userBAttempt);
    });
  });

  describe('5. Component & role-boundary rendering checks', () => {
    const TEACHER: PublicUser = {
      id: 'seed-teacher-1',
      fullName: 'Thầy Nguyễn Minh Hưng',
      contact: 'thayhung@mathexam.vn',
      className: 'Giáo viên',
      role: 'teacher',
      status: 'approved',
      createdAt: '2027-01-01T08:00:00.000Z',
    };

    const STUDENT: PublicUser = {
      id: 'seed-student-approved',
      fullName: 'Nguyễn Văn An',
      contact: 'hocsinh@mathexam.vn',
      className: '12A1',
      role: 'student',
      status: 'approved',
      createdAt: '2027-01-01T08:00:00.000Z',
    };

    it('enforces guest vs student vs teacher visibility across Header, PracticeHubScreen, CommandPalette, TeacherAdminScreen, and HomeScreen', () => {
      // Guest PracticeHubScreen locks Đề số 02–08 on both tracks
      for (const track of ['thpt', 'tsa'] as const) {
        const html = renderToStaticMarkup(
          createElement(PracticeHubScreen, {
            activeTrack: track,
            onChangeTrack: noop,
            history: {},
            hasFullAccess: false,
            onStartExam: noop,
            onRequestAuth: noop,
            onClearHistory: noop,
          }),
        );
        const plain = stripHtml(html);
        expect(plain.match(/Làm bài/g)?.length).toBe(1);
        expect(plain.match(/Đã khóa/g)?.length).toBe(7);
        expect(html.match(/Đăng nhập để mở<\/button>/g)?.length).toBe(7);
      }

      // Guest CommandPalette marks Đề số 02–08 locked and hides Nạp đề + Quản lý lớp
      const guestPalette = stripHtml(
        renderToStaticMarkup(
          createElement(CommandPalette, {
            isOpen: true,
            onClose: noop,
            theme: 'light',
            screen: 'home',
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
        ),
      );
      expect(guestPalette.match(/Đã khóa · Đăng nhập để mở/g)?.length).toBe(14);
      expect(guestPalette).not.toContain('Nạp đề từ file');
      expect(guestPalette).not.toContain('Quản lý lớp');

      // Student CommandPalette unlocks all 16, shows Nạp đề từ file, hides Quản lý lớp
      const studentPalette = stripHtml(
        renderToStaticMarkup(
          createElement(CommandPalette, {
            isOpen: true,
            onClose: noop,
            theme: 'light',
            screen: 'practice',
            activeExam: THPT_EXAM_01,
            allBankExams: ALL_BANK_EXAMS,
            isAuthenticated: true,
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
        ),
      );
      expect(studentPalette).not.toContain('Đã khóa');
      expect(studentPalette).toContain('Nạp đề từ file');
      expect(studentPalette).not.toContain('Quản lý lớp');

      // Teacher CommandPalette shows both Nạp đề từ file and Quản lý lớp
      const teacherPalette = stripHtml(
        renderToStaticMarkup(
          createElement(CommandPalette, {
            isOpen: true,
            onClose: noop,
            theme: 'dark',
            screen: 'admin',
            activeExam: TSA_EXAM_01,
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
        ),
      );
      expect(teacherPalette).toContain('Nạp đề từ file');
      expect(teacherPalette).toContain('Quản lý lớp');

      // Header on home: guest hides Nạp đề; student shows Nạp đề, hides Quản lý lớp; teacher shows both
      const guestHeader = stripHtml(
        renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen: 'home',
            examOrigin: 'practice',
            examType: 'thpt',
            examTitle: getMinimalExamTitle(THPT_EXAM_01),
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
        ),
      );
      expect(guestHeader).not.toContain('Nạp đề');
      expect(guestHeader).not.toContain('Quản lý lớp');

      const studentHeader = stripHtml(
        renderToStaticMarkup(
          createElement(Header, {
            theme: 'light',
            onToggleTheme: noop,
            screen: 'practice',
            examOrigin: 'practice',
            examType: 'thpt',
            examTitle: getMinimalExamTitle(THPT_EXAM_01),
            isAuthenticated: true,
            isTeacher: false,
            userName: STUDENT.fullName,
            userRoleLabel: 'Lớp 12A1',
            onOpenHome: noop,
            onOpenPractice: noop,
            onOpenUpload: noop,
            onOpenAdmin: noop,
            onOpenAuth: noop,
            onLogout: noop,
            onRequestBackToOrigin: noop,
          }),
        ),
      );
      expect(studentHeader).toContain('Nạp đề');
      expect(studentHeader).not.toContain('Quản lý lớp');

      // TeacherAdminScreen blocks student; HomeScreen keeps Chuyên Bắc Giang & zero achievements
      const studentAdmin = stripHtml(
        renderToStaticMarkup(
          createElement(
            AuthProvider,
            { initialUser: STUDENT },
            createElement(TeacherAdminScreen, { onBackToPractice: noop }),
          ),
        ),
      );
      expect(studentAdmin).toContain('Khu vực dành riêng cho giáo viên');
      expect(studentAdmin).not.toContain('Tạo mã mời 1 lần');

      const teacherAdmin = stripHtml(
        renderToStaticMarkup(
          createElement(
            AuthProvider,
            { initialUser: TEACHER },
            createElement(TeacherAdminScreen, { onBackToPractice: noop }),
          ),
        ),
      );
      expect(teacherAdmin).toContain('Tạo mã mời 1 lần');

      const homePlain = stripHtml(
        renderToStaticMarkup(
          createElement(
            AuthProvider,
            { initialUser: null },
            createElement(HomeScreen, {
              onTryDemo: noop,
              onOpenPractice: noop,
              onOpenAuth: noop,
            }),
          ),
        ),
      );
      expect(homePlain).toContain('Cựu học sinh THPT Chuyên Bắc Giang');
      expect(homePlain).toContain(TEACHER_PROFILE.fullName);
      expect(homePlain.toLowerCase()).not.toContain('thành tích');
      expect(homePlain.toLowerCase()).not.toContain('giải thưởng');

      const modalPlain = stripHtml(
        renderToStaticMarkup(
          createElement(
            AuthProvider,
            { initialUser: null },
            createElement(AuthModal, {
              open: true,
              initialTab: 'login',
              onClose: noop,
              onAuthSuccess: noop,
            }),
          ),
        ),
      );
      expect(modalPlain).toContain('Dùng thử nhanh');
    });
  });
});
