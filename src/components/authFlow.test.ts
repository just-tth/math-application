import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import { TEACHER_PROFILE } from '../data/teacherProfile';
import { DEMO_ACCOUNTS } from '../services/localAuthRepository';
import type { PublicUser } from '../types/auth';
import { AuthModal } from './AuthModal';
import { HomeScreen } from './HomeScreen';
import { TeacherAdminScreen } from './TeacherAdminScreen';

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

const FORBIDDEN_ACHIEVEMENTS = [
  'thành tích',
  'giải thưởng',
  'huy chương',
  'thủ khoa',
  'á khoa',
  'bằng khen',
  'giải nhất',
  'giải nhì',
  'giải ba',
  'học sinh giỏi quốc gia',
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

const TEACHER_USER: PublicUser = {
  id: 'seed-teacher-1',
  fullName: 'Thầy Nguyễn Minh Hưng',
  contact: 'thayhung@mathexam.vn',
  className: 'Giáo viên',
  role: 'teacher',
  status: 'approved',
  createdAt: '2027-01-01T08:00:00.000Z',
  approvedAt: '2027-01-01T08:00:00.000Z',
};

const APPROVED_STUDENT_USER: PublicUser = {
  id: 'seed-student-approved',
  fullName: 'Nguyễn Văn An',
  contact: 'hocsinh@mathexam.vn',
  className: '12A1',
  role: 'student',
  status: 'approved',
  createdAt: '2027-01-01T08:00:00.000Z',
  approvedAt: '2027-01-01T08:00:00.000Z',
};

describe('M2 AuthContext, HomeScreen, AuthModal & TeacherAdminScreen', () => {
  it('renders HomeScreen for guests with teacher bio, Chuyên Bắc Giang, zero achievements, and Demo CTA', () => {
    const html = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: null },
        createElement(HomeScreen, {
          onTryDemo: noop,
          onOpenPractice: noop,
          onOpenAuth: noop,
          onOpenAdmin: noop,
        }),
      ),
    );
    const plain = stripHtml(html);
    const lower = plain.toLowerCase();

    expect(plain).toContain(TEACHER_PROFILE.fullName);
    expect(plain).toContain('Cựu học sinh THPT Chuyên Bắc Giang');
    expect(plain).toContain(TEACHER_PROFILE.university);
    expect(plain).toContain(TEACHER_PROFILE.major);
    expect(plain).toContain(TEACHER_PROFILE.contact.phone);
    expect(plain).toContain(TEACHER_PROFILE.contact.email);
    expect(plain).toContain(TEACHER_PROFILE.platformPurpose);

    expect(plain).toContain('Làm thử Demo');
    expect(plain).toContain('Đăng nhập / Đăng ký');
    expect(plain).not.toContain('Vào Phòng luyện');
    expect(plain).not.toContain('Quản lý lớp');

    expect(plain).toContain('Phòng luyện THPT');
    expect(plain).toContain('Phòng luyện TSA');
    expect(plain).toContain('Đề số 01');
    expect(plain).toContain('Đề số 08');

    for (const term of FORBIDDEN_ACHIEVEMENTS) {
      expect(lower).not.toContain(term);
    }
    assertMinimalUi(html);
  });

  it('renders HomeScreen with authenticated student vs teacher shortcuts', () => {
    const studentHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: APPROVED_STUDENT_USER },
        createElement(HomeScreen, {
          onTryDemo: noop,
          onOpenPractice: noop,
          onOpenAuth: noop,
          onOpenAdmin: noop,
        }),
      ),
    );
    const studentPlain = stripHtml(studentHtml);
    expect(studentPlain).toContain('Vào Phòng luyện');
    expect(studentPlain).toContain(APPROVED_STUDENT_USER.fullName);
    expect(studentPlain).not.toContain('Quản lý lớp');
    assertMinimalUi(studentHtml);

    const teacherHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: TEACHER_USER },
        createElement(HomeScreen, {
          onTryDemo: noop,
          onOpenPractice: noop,
          onOpenAuth: noop,
          onOpenAdmin: noop,
        }),
      ),
    );
    const teacherPlain = stripHtml(teacherHtml);
    expect(teacherPlain).toContain('Vào Phòng luyện');
    expect(teacherPlain).toContain('Quản lý lớp');
    assertMinimalUi(teacherHtml);
  });

  it('renders AuthModal closed vs login tab with demo switcher & promptMessage vs register tab', () => {
    const closedHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: null },
        createElement(AuthModal, {
          open: false,
          onClose: noop,
          onAuthSuccess: noop,
        }),
      ),
    );
    expect(closedHtml).toBe('');

    const loginHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: null },
        createElement(AuthModal, {
          open: true,
          initialTab: 'login',
          promptMessage: 'Đăng nhập tài khoản đã duyệt để mở Đề số 02.',
          onClose: noop,
          onAuthSuccess: noop,
        }),
      ),
    );
    const loginPlain = stripHtml(loginHtml);
    expect(loginHtml).toContain('role="dialog"');
    expect(loginHtml).toContain('aria-modal="true"');
    expect(loginPlain).toContain('Đăng nhập');
    expect(loginPlain).toContain('Đăng ký học sinh');
    expect(loginPlain).toContain('SĐT hoặc Email');
    expect(loginPlain).toContain('Mật khẩu');
    expect(loginPlain).toContain('Dùng thử nhanh');
    expect(loginPlain).toContain(
      'Đăng nhập tài khoản đã duyệt để mở Đề số 02.',
    );
    for (const demo of DEMO_ACCOUNTS) {
      expect(loginPlain).toContain(demo.label);
    }
    assertMinimalUi(loginHtml);

    const registerHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: null },
        createElement(AuthModal, {
          open: true,
          initialTab: 'register',
          onClose: noop,
          onAuthSuccess: noop,
        }),
      ),
    );
    const registerPlain = stripHtml(registerHtml);
    expect(registerPlain).toContain('Họ tên');
    expect(registerPlain).toContain('SĐT hoặc Email');
    expect(registerPlain).toContain('Lớp');
    expect(registerPlain).toContain('Mật khẩu');
    expect(registerPlain).toContain('Mã mời (không bắt buộc)');
    expect(registerPlain).toContain('Chờ thầy duyệt');
    assertMinimalUi(registerHtml);
  });

  it('renders TeacherAdminScreen for authenticated teacher and blocks non-teacher roles', () => {
    const guestHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: null },
        createElement(TeacherAdminScreen, {
          onBackToPractice: noop,
        }),
      ),
    );
    const guestPlain = stripHtml(guestHtml);
    expect(guestPlain).toContain('Khu vực dành riêng cho giáo viên');
    expect(guestPlain).not.toContain('Tạo mã mời 1 lần');
    assertMinimalUi(guestHtml);

    const studentHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: APPROVED_STUDENT_USER },
        createElement(TeacherAdminScreen, {
          onBackToPractice: noop,
        }),
      ),
    );
    const studentPlain = stripHtml(studentHtml);
    expect(studentPlain).toContain('Khu vực dành riêng cho giáo viên');
    expect(studentPlain).not.toContain('Tạo mã mời 1 lần');
    assertMinimalUi(studentHtml);

    const teacherHtml = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: TEACHER_USER },
        createElement(TeacherAdminScreen, {
          onBackToPractice: noop,
          onShowToast: noop,
        }),
      ),
    );
    const teacherPlain = stripHtml(teacherHtml);
    expect(teacherPlain).toContain('Quản lý lớp & Duyệt tài khoản');
    expect(teacherPlain).toContain('Tất cả');
    expect(teacherPlain).toContain('Chờ duyệt');
    expect(teacherPlain).toContain('Đã duyệt');
    expect(teacherPlain).toContain('Bị từ chối / Khóa');
    expect(teacherPlain).toContain('Tạo mã mời 1 lần');
    assertMinimalUi(teacherHtml);
  });
});
