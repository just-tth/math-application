import { beforeEach, describe, expect, it } from 'vitest';
import { TEACHER_PROFILE } from '../data/teacherProfile';
import {
  AUTH_INVITES_STORAGE_KEY,
  AUTH_SESSION_STORAGE_KEY,
  AUTH_USERS_STORAGE_KEY,
  DEMO_ACCOUNTS,
  LocalStorageAuthRepository,
  normalizeContact,
} from './localAuthRepository';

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

describe('LocalStorageAuthRepository & TeacherProfile', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      configurable: true,
      writable: true,
    });
    mockStorage.clear();
  });

  it('seeds teacher, approved student, pending student, and 2 unused invite codes idempotently', async () => {
    const repo = new LocalStorageAuthRepository();

    expect(await repo.getCurrentUser()).toBeNull();
    expect(repo.getCurrentUserSync()).toBeNull();

    // Login as seeded teacher
    const teacherDemo = DEMO_ACCOUNTS.find((a) => a.role === 'teacher')!;
    const teacherLogin = await repo.login({
      contact: teacherDemo.contact,
      password: teacherDemo.password,
    });
    expect(teacherLogin.ok).toBe(true);
    if (!teacherLogin.ok) return;
    expect(teacherLogin.user.role).toBe('teacher');
    expect(teacherLogin.user.status).toBe('approved');

    const usersResult = await repo.listUsers();
    expect(usersResult.ok).toBe(true);
    if (!usersResult.ok) return;
    expect(usersResult.items).toHaveLength(3);
    expect(usersResult.items.some((u) => u.id === 'seed-teacher-1' && u.role === 'teacher')).toBe(true);
    expect(usersResult.items.some((u) => u.id === 'seed-student-approved' && u.status === 'approved')).toBe(true);
    expect(usersResult.items.some((u) => u.id === 'seed-student-pending' && u.status === 'pending')).toBe(true);

    const invitesResult = await repo.listInviteCodes();
    expect(invitesResult.ok).toBe(true);
    if (!invitesResult.ok) return;
    expect(invitesResult.items.map((c) => c.code)).toEqual([
      'CHUYENBG-01',
      'TOANLOP-02',
    ]);
    expect(invitesResult.items.every((c) => !c.usedByUserId)).toBe(true);

    // Corrupted storage re-seeds cleanly
    mockStorage.setItem(AUTH_USERS_STORAGE_KEY, '{corrupt');
    mockStorage.setItem(AUTH_INVITES_STORAGE_KEY, 'not-json');
    const reseededLogin = await repo.login({
      contact: teacherDemo.contact,
      password: teacherDemo.password,
    });
    expect(reseededLogin.ok).toBe(true);
  });

  it('works cleanly with SSR in-memory fallback when localStorage is unavailable', async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    const repo = new LocalStorageAuthRepository();
    const res = await repo.login({
      contact: 'hocsinh@mathexam.vn',
      password: 'student123',
    });
    expect(res.ok).toBe(true);
    expect(repo.getCurrentUserSync()?.id).toBe('seed-student-approved');
  });

  it('normalizes phone formats and email casing consistently across register and login', async () => {
    expect(normalizeContact(' 0912 345 678 ')).toBe('0912345678');
    expect(normalizeContact('0912.345.678')).toBe('0912345678');
    expect(normalizeContact('0912-345-678')).toBe('0912345678');
    expect(normalizeContact('  HocSinh@MathExam.VN ')).toBe('hocsinh@mathexam.vn');

    const repo = new LocalStorageAuthRepository();

    // Case-insensitive login on seeded email
    const emailLogin = await repo.login({
      contact: 'HOCSINH@mathexam.vn',
      password: 'student123',
    });
    expect(emailLogin.ok).toBe(true);
    await repo.logout();

    // Register with formatted phone + invite code, then login with dot/hyphen format
    const reg = await repo.register({
      fullName: 'Phạm Gia Huy',
      contact: '0988 111 222',
      className: '12A3',
      password: 'pass1234',
      inviteCode: 'chuyenbg-01',
    });
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;
    expect(reg.sessionCreated).toBe(true);
    expect(reg.user.status).toBe('approved');
    expect(reg.user.approvedByInviteCode).toBe('CHUYENBG-01');

    await repo.logout();
    const phoneLogin = await repo.login({
      contact: '0988.111-222',
      password: 'pass1234',
    });
    expect(phoneLogin.ok).toBe(true);
    if (!phoneLogin.ok) return;
    expect(phoneLogin.user.id).toBe(reg.user.id);
  });

  it('enforces strict register validation ordering without burning invite codes', async () => {
    const repo = new LocalStorageAuthRepository();

    // 1. Validation error with valid unused invite code must NOT burn CHUYENBG-01
    const shortPass = await repo.register({
      fullName: 'Lê Minh',
      contact: '0901234567',
      className: '12A1',
      password: '123',
      inviteCode: 'CHUYENBG-01',
    });
    expect(shortPass.ok).toBe(false);
    if (!shortPass.ok) {
      expect(shortPass.code).toBe('VALIDATION_ERROR');
    }

    // 2. Duplicate contact with valid unused invite code must NOT burn CHUYENBG-01
    const duplicate = await repo.register({
      fullName: 'Trùng Tài Khoản',
      contact: 'HOCSINH@mathexam.vn',
      className: '12A1',
      password: 'password123',
      inviteCode: 'CHUYENBG-01',
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.code).toBe('DUPLICATE_CONTACT');
    }

    // 3. Invalid invite code does not create user
    const badCode = await repo.register({
      fullName: 'Học Sinh Mới',
      contact: '0909888777',
      className: '12A1',
      password: 'password123',
      inviteCode: 'NO-SUCH-CODE',
    });
    expect(badCode.ok).toBe(false);
    if (!badCode.ok) {
      expect(badCode.code).toBe('INVALID_INVITE_CODE');
    }

    // CHUYENBG-01 is still unused and works now
    const valid = await repo.register({
      fullName: 'Học Sinh Mới',
      contact: '0909888777',
      className: '12A1',
      password: 'password123',
      inviteCode: 'CHUYENBG-01',
    });
    expect(valid.ok).toBe(true);
    if (!valid.ok) return;
    expect(valid.sessionCreated).toBe(true);
    expect(valid.user.status).toBe('approved');

    // Reusing the same invite code fails
    await repo.logout();
    const reuse = await repo.register({
      fullName: 'Học Sinh Thứ Hai',
      contact: '0909888666',
      className: '12A2',
      password: 'password123',
      inviteCode: 'CHUYENBG-01',
    });
    expect(reuse.ok).toBe(false);
    if (!reuse.ok) {
      expect(reuse.code).toBe('INVALID_INVITE_CODE');
    }
  });

  it('registers without invite code as pending and enforces status checks on login', async () => {
    const repo = new LocalStorageAuthRepository();

    const pendingReg = await repo.register({
      fullName: 'Đỗ Khánh Linh',
      contact: 'linh@mathexam.vn',
      className: '12A4',
      password: 'secret',
    });
    expect(pendingReg.ok).toBe(true);
    if (!pendingReg.ok) return;
    expect(pendingReg.sessionCreated).toBe(false);
    expect(pendingReg.user.status).toBe('pending');
    expect(await repo.getCurrentUser()).toBeNull();

    // Pending user login fails with PENDING_APPROVAL and creates no session
    const pendingLogin = await repo.login({
      contact: 'linh@mathexam.vn',
      password: 'secret',
    });
    expect(pendingLogin.ok).toBe(false);
    if (!pendingLogin.ok) {
      expect(pendingLogin.code).toBe('PENDING_APPROVAL');
    }
    expect(await repo.getCurrentUser()).toBeNull();

    // Wrong password fails cleanly
    const wrongPass = await repo.login({
      contact: 'linh@mathexam.vn',
      password: 'wrong',
    });
    expect(wrongPass.ok).toBe(false);
    if (!wrongPass.ok) {
      expect(wrongPass.code).toBe('INVALID_CREDENTIALS');
    }
  });

  it('enforces teacher-only authorization, account transitions, and session invalidation', async () => {
    const repo = new LocalStorageAuthRepository();

    // Unauthenticated guest cannot call teacher endpoints
    expect((await repo.listUsers()).ok).toBe(false);
    expect((await repo.listInviteCodes()).ok).toBe(false);
    expect((await repo.updateUserStatus('seed-student-pending', 'approved')).ok).toBe(false);
    expect((await repo.generateInviteCode('seed-teacher-1')).ok).toBe(false);

    // Approved student also receives UNAUTHORIZED
    await repo.login({ contact: 'hocsinh@mathexam.vn', password: 'student123' });
    const studentListRes = await repo.listUsers();
    expect(studentListRes.ok).toBe(false);
    if (!studentListRes.ok) {
      expect(studentListRes.code).toBe('UNAUTHORIZED');
    }
    const studentInviteRes = await repo.generateInviteCode('seed-student-approved');
    expect(studentInviteRes.ok).toBe(false);
    if (!studentInviteRes.ok) {
      expect(studentInviteRes.code).toBe('UNAUTHORIZED');
    }
    await repo.logout();

    // Login as teacher
    await repo.login({ contact: 'thayhung@mathexam.vn', password: 'teacher123' });

    // Teacher cannot lock/reject their own account
    const selfLock = await repo.updateUserStatus('seed-teacher-1', 'locked');
    expect(selfLock.ok).toBe(false);
    if (!selfLock.ok) {
      expect(selfLock.code).toBe('VALIDATION_ERROR');
    }

    // Missing userId returns NOT_FOUND
    const missing = await repo.updateUserStatus('non-existent-id', 'approved');
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.code).toBe('NOT_FOUND');
    }

    // Approve pending student -> student can login
    const approved = await repo.updateUserStatus('seed-student-pending', 'approved');
    expect(approved.ok).toBe(true);
    await repo.logout();

    const nowApprovedLogin = await repo.login({
      contact: 'choduyet@mathexam.vn',
      password: 'student123',
    });
    expect(nowApprovedLogin.ok).toBe(true);
    expect(repo.getCurrentUserSync()?.id).toBe('seed-student-pending');

    // Simulate teacher locking that student while student holds a session record
    await repo.logout();
    await repo.login({ contact: 'thayhung@mathexam.vn', password: 'teacher123' });
    await repo.updateUserStatus('seed-student-pending', 'locked');
    await repo.logout();

    // Locked student login rejected
    const lockedLogin = await repo.login({
      contact: 'choduyet@mathexam.vn',
      password: 'student123',
    });
    expect(lockedLogin.ok).toBe(false);
    if (!lockedLogin.ok) {
      expect(lockedLogin.code).toBe('ACCOUNT_LOCKED');
    }

    // Even if a stale session points to a locked/non-approved user, getCurrentUser clears it
    mockStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({ userId: 'seed-student-pending', loggedInAt: new Date().toISOString() }),
    );
    expect(repo.getCurrentUserSync()).toBeNull();
    expect(mockStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
    expect(await repo.getCurrentUser()).toBeNull();

    // Teacher rejects account -> ACCOUNT_REJECTED on login, then re-approves
    await repo.login({ contact: 'thayhung@mathexam.vn', password: 'teacher123' });
    await repo.updateUserStatus('seed-student-pending', 'rejected');
    await repo.logout();

    const rejectedLogin = await repo.login({
      contact: 'choduyet@mathexam.vn',
      password: 'student123',
    });
    expect(rejectedLogin.ok).toBe(false);
    if (!rejectedLogin.ok) {
      expect(rejectedLogin.code).toBe('ACCOUNT_REJECTED');
    }

    // Teacher generates multiple unique invite codes without collisions or clutter tokens
    await repo.login({ contact: 'thayhung@mathexam.vn', password: 'teacher123' });
    const generatedCodes = new Set<string>();
    for (let i = 0; i < 10; i += 1) {
      const gen = await repo.generateInviteCode('seed-teacher-1');
      expect(gen.ok).toBe(true);
      if (!gen.ok) continue;
      expect(gen.inviteCode.code).toMatch(/^TOAN-[A-Z0-9]{4}$/);
      expect(gen.inviteCode.code).not.toContain('2025');
      expect(gen.inviteCode.code).not.toContain('2026');
      expect(generatedCodes.has(gen.inviteCode.code)).toBe(false);
      generatedCodes.add(gen.inviteCode.code);
    }
  });

  it('keeps TEACHER_PROFILE free of achievements and forbidden clutter while explicitly noting highSchool', () => {
    expect(TEACHER_PROFILE.highSchool).toContain('Cựu học sinh THPT Chuyên Bắc Giang');
    expect(TEACHER_PROFILE.university.length).toBeGreaterThan(0);
    expect(TEACHER_PROFILE.major.length).toBeGreaterThan(0);
    expect(TEACHER_PROFILE.platformPurpose.length).toBeGreaterThan(0);
    expect(TEACHER_PROFILE.contact.phone.length).toBeGreaterThan(0);
    expect(TEACHER_PROFILE.contact.email.length).toBeGreaterThan(0);

    const serialized = JSON.stringify(TEACHER_PROFILE).toLowerCase();
    for (const forbidden of [
      '2025',
      '2026',
      '.pdf',
      'thành tích',
      'giải thưởng',
      'huy chương',
      'thủ khoa',
      'á khoa',
    ]) {
      expect(serialized).not.toContain(forbidden);
    }
  });
});
