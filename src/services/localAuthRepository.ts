import type {
  AuthListResult,
  AuthResult,
  AuthUser,
  InviteCode,
  InviteCodeResult,
  LoginInput,
  PublicUser,
  RegisterInput,
  UserStatus,
} from '../types/auth';
import type { AuthRepository } from './authRepository';

export const AUTH_USERS_STORAGE_KEY = 'mathexam-auth-users-v1';
export const AUTH_INVITES_STORAGE_KEY = 'mathexam-auth-invites-v1';
export const AUTH_SESSION_STORAGE_KEY = 'mathexam-auth-session-v1';

interface AuthSessionRecord {
  userId: string;
  loggedInAt: string;
}

export interface DemoAccountPreset {
  id: string;
  label: string;
  role: AuthUser['role'];
  expectedStatus: UserStatus;
  contact: string;
  password: string;
  description: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccountPreset[] = [
  {
    id: 'seed-teacher-1',
    label: 'Giáo viên',
    role: 'teacher',
    expectedStatus: 'approved',
    contact: 'thayhung@mathexam.vn',
    password: 'teacher123',
    description: 'Toàn quyền quản lý lớp, duyệt học sinh và tạo mã mời.',
  },
  {
    id: 'seed-student-approved',
    label: 'Học sinh đã duyệt',
    role: 'student',
    expectedStatus: 'approved',
    contact: 'hocsinh@mathexam.vn',
    password: 'student123',
    description: 'Mở khóa toàn bộ 16 đề và lưu lịch sử làm bài riêng.',
  },
  {
    id: 'seed-student-pending',
    label: 'Học sinh chờ duyệt',
    role: 'student',
    expectedStatus: 'pending',
    contact: 'choduyet@mathexam.vn',
    password: 'student123',
    description: 'Kiểm tra thông báo Chờ thầy duyệt khi chưa được kích hoạt.',
  },
];

// shortcut: deterministic salted digest for the localStorage prototype; Supabase Auth handles production password hashing.
export function hashPassword(rawPassword: string): string {
  const input = `mathexam-v1:${rawPassword}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function normalizeContact(rawContact: string): string {
  const trimmed = rawContact.trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  return trimmed.replace(/[\s.-]+/g, '');
}

function toPublicUser(user: AuthUser): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    contact: user.contact,
    className: user.className,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    ...(user.approvedAt !== undefined ? { approvedAt: user.approvedAt } : {}),
    ...(user.approvedByInviteCode !== undefined
      ? { approvedByInviteCode: user.approvedByInviteCode }
      : {}),
  };
}

function createSeedUsers(): AuthUser[] {
  const seedTimestamp = '2027-01-01T08:00:00.000Z';
  return [
    {
      id: 'seed-teacher-1',
      fullName: 'Thầy Nguyễn Minh Hưng',
      contact: 'thayhung@mathexam.vn',
      className: 'Giáo viên',
      passwordHash: hashPassword('teacher123'),
      role: 'teacher',
      status: 'approved',
      createdAt: seedTimestamp,
      approvedAt: seedTimestamp,
    },
    {
      id: 'seed-student-approved',
      fullName: 'Nguyễn Văn An',
      contact: 'hocsinh@mathexam.vn',
      className: '12A1',
      passwordHash: hashPassword('student123'),
      role: 'student',
      status: 'approved',
      createdAt: seedTimestamp,
      approvedAt: seedTimestamp,
    },
    {
      id: 'seed-student-pending',
      fullName: 'Trần Bảo Ngọc',
      contact: 'choduyet@mathexam.vn',
      className: '12A2',
      passwordHash: hashPassword('student123'),
      role: 'student',
      status: 'pending',
      createdAt: seedTimestamp,
    },
  ];
}

function createSeedInvites(): InviteCode[] {
  const seedTimestamp = '2027-01-01T08:00:00.000Z';
  return [
    {
      code: 'CHUYENBG-01',
      createdAt: seedTimestamp,
      createdBy: 'seed-teacher-1',
    },
    {
      code: 'TOANLOP-02',
      createdAt: seedTimestamp,
      createdBy: 'seed-teacher-1',
    },
  ];
}

const INVITE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const FORBIDDEN_CODE_FRAGMENTS = ['2025', '2026'];

function isValidAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false;
  const u = value as Record<string, unknown>;
  return (
    typeof u.id === 'string' &&
    u.id.length > 0 &&
    typeof u.fullName === 'string' &&
    typeof u.contact === 'string' &&
    typeof u.className === 'string' &&
    typeof u.passwordHash === 'string' &&
    (u.role === 'teacher' || u.role === 'student') &&
    (u.status === 'pending' ||
      u.status === 'approved' ||
      u.status === 'rejected' ||
      u.status === 'locked') &&
    typeof u.createdAt === 'string'
  );
}

function isValidInviteCode(value: unknown): value is InviteCode {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.code === 'string' &&
    c.code.length > 0 &&
    typeof c.createdAt === 'string' &&
    typeof c.createdBy === 'string'
  );
}

export class LocalStorageAuthRepository implements AuthRepository {
  private memoryFallback = new Map<string, string>();

  private getStorage(): Storage | null {
    try {
      if (
        typeof globalThis !== 'undefined' &&
        'localStorage' in globalThis &&
        globalThis.localStorage
      ) {
        return globalThis.localStorage;
      }
    } catch {
      return null;
    }
    return null;
  }

  private readRaw(key: string): string | null {
    const storage = this.getStorage();
    if (storage) {
      try {
        return storage.getItem(key);
      } catch {
        return this.memoryFallback.get(key) ?? null;
      }
    }
    return this.memoryFallback.get(key) ?? null;
  }

  private writeRaw(key: string, value: string): void {
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.setItem(key, value);
        return;
      } catch {
        // Fall through to in-memory storage on quota or restricted mode
      }
    }
    this.memoryFallback.set(key, value);
  }

  private removeRaw(key: string): void {
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore restricted storage errors
      }
    }
    this.memoryFallback.delete(key);
  }

  private ensureUsers(): AuthUser[] {
    const raw = this.readRaw(AUTH_USERS_STORAGE_KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isValidAuthUser);
          if (valid.length > 0) {
            return valid;
          }
        }
      } catch {
        // Corrupted JSON -> re-seed below
      }
    }
    const seeded = createSeedUsers();
    this.writeRaw(AUTH_USERS_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  private saveUsers(users: AuthUser[]): void {
    this.writeRaw(AUTH_USERS_STORAGE_KEY, JSON.stringify(users));
  }

  private ensureInvites(): InviteCode[] {
    const raw = this.readRaw(AUTH_INVITES_STORAGE_KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isValidInviteCode);
          if (valid.length > 0) {
            return valid;
          }
        }
      } catch {
        // Corrupted JSON -> re-seed below
      }
    }
    const seeded = createSeedInvites();
    this.writeRaw(AUTH_INVITES_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  private saveInvites(invites: InviteCode[]): void {
    this.writeRaw(AUTH_INVITES_STORAGE_KEY, JSON.stringify(invites));
  }

  private readSession(): AuthSessionRecord | null {
    const raw = this.readRaw(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof (parsed as AuthSessionRecord).userId === 'string' &&
        (parsed as AuthSessionRecord).userId.length > 0
      ) {
        return parsed as AuthSessionRecord;
      }
    } catch {
      return null;
    }
    return null;
  }

  private writeSession(userId: string): void {
    const record: AuthSessionRecord = {
      userId,
      loggedInAt: new Date().toISOString(),
    };
    this.writeRaw(AUTH_SESSION_STORAGE_KEY, JSON.stringify(record));
  }

  private clearSession(): void {
    this.removeRaw(AUTH_SESSION_STORAGE_KEY);
  }

  private getActiveUserRecord(): AuthUser | null {
    const users = this.ensureUsers();
    this.ensureInvites();
    const session = this.readSession();
    if (!session) return null;
    const found = users.find((u) => u.id === session.userId);
    if (!found || found.status !== 'approved') {
      this.clearSession();
      return null;
    }
    return found;
  }

  private requireApprovedTeacher(): AuthUser | null {
    const current = this.getActiveUserRecord();
    if (!current || current.role !== 'teacher') {
      return null;
    }
    return current;
  }

  getCurrentUserSync(): PublicUser | null {
    const active = this.getActiveUserRecord();
    return active ? toPublicUser(active) : null;
  }

  async getCurrentUser(): Promise<PublicUser | null> {
    return this.getCurrentUserSync();
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const users = this.ensureUsers();
    this.ensureInvites();

    const normalizedContact = normalizeContact(input.contact);
    if (!normalizedContact || !input.password) {
      return {
        ok: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Vui lòng nhập đầy đủ SĐT/Email và mật khẩu.',
      };
    }

    const expectedHash = hashPassword(input.password);
    const matched = users.find(
      (u) =>
        normalizeContact(u.contact) === normalizedContact &&
        u.passwordHash === expectedHash,
    );

    if (!matched) {
      return {
        ok: false,
        code: 'INVALID_CREDENTIALS',
        message: 'SĐT/Email hoặc mật khẩu chưa chính xác.',
      };
    }

    if (matched.status === 'pending') {
      return {
        ok: false,
        code: 'PENDING_APPROVAL',
        message: 'Tài khoản đang ở trạng thái Chờ thầy duyệt.',
        user: toPublicUser(matched),
      };
    }

    if (matched.status === 'rejected') {
      return {
        ok: false,
        code: 'ACCOUNT_REJECTED',
        message: 'Tài khoản đã bị từ chối. Vui lòng liên hệ giáo viên.',
      };
    }

    if (matched.status === 'locked') {
      return {
        ok: false,
        code: 'ACCOUNT_LOCKED',
        message: 'Tài khoản đang bị khóa. Vui lòng liên hệ giáo viên.',
      };
    }

    this.writeSession(matched.id);
    return {
      ok: true,
      sessionCreated: true,
      user: toPublicUser(matched),
      message: 'Đăng nhập thành công.',
    };
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    const users = this.ensureUsers();
    const invites = this.ensureInvites();

    const fullName = input.fullName.trim();
    const trimmedContact = input.contact.trim();
    const normalizedContact = normalizeContact(trimmedContact);
    const className = input.className.trim();
    const trimmedInvite = (input.inviteCode ?? '').trim().toUpperCase();

    // 1. Validate required fields before checking duplicates or invite codes
    if (
      !fullName ||
      !normalizedContact ||
      !className ||
      input.password.length < 4
    ) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message:
          'Vui lòng nhập đầy đủ Họ tên, SĐT/Email, Lớp và mật khẩu từ 4 ký tự trở lên.',
      };
    }

    // 2. Check duplicate normalized contact before consuming or rejecting invite code
    const duplicate = users.find(
      (u) => normalizeContact(u.contact) === normalizedContact,
    );
    if (duplicate) {
      return {
        ok: false,
        code: 'DUPLICATE_CONTACT',
        message: 'SĐT hoặc Email này đã được đăng ký trước đó.',
      };
    }

    // 3. Validate invite code if provided
    let matchedInviteIndex = -1;
    if (trimmedInvite.length > 0) {
      matchedInviteIndex = invites.findIndex(
        (c) => c.code.toUpperCase() === trimmedInvite && !c.usedByUserId,
      );
      if (matchedInviteIndex === -1) {
        return {
          ok: false,
          code: 'INVALID_INVITE_CODE',
          message: 'Mã mời không hợp lệ hoặc đã được sử dụng.',
        };
      }
    }

    // 4. Atomic commit
    const now = new Date().toISOString();
    const userId = `student-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    if (matchedInviteIndex !== -1) {
      const targetInvite = invites[matchedInviteIndex];
      const approvedUser: AuthUser = {
        id: userId,
        fullName,
        contact: trimmedContact,
        className,
        passwordHash: hashPassword(input.password),
        role: 'student',
        status: 'approved',
        createdAt: now,
        approvedAt: now,
        approvedByInviteCode: targetInvite.code,
      };

      const nextInvites = invites.map((item, idx) =>
        idx === matchedInviteIndex
          ? {
              ...item,
              usedByUserId: approvedUser.id,
              usedByName: approvedUser.fullName,
              usedAt: now,
            }
          : item,
      );

      this.saveUsers([...users, approvedUser]);
      this.saveInvites(nextInvites);
      this.writeSession(approvedUser.id);

      return {
        ok: true,
        sessionCreated: true,
        user: toPublicUser(approvedUser),
        message:
          'Đăng ký thành công với mã mời. Tài khoản đã được kích hoạt ngay.',
      };
    }

    const pendingUser: AuthUser = {
      id: userId,
      fullName,
      contact: trimmedContact,
      className,
      passwordHash: hashPassword(input.password),
      role: 'student',
      status: 'pending',
      createdAt: now,
    };

    this.saveUsers([...users, pendingUser]);

    return {
      ok: true,
      sessionCreated: false,
      user: toPublicUser(pendingUser),
      message: 'Đăng ký thành công. Tài khoản đang Chờ thầy duyệt.',
    };
  }

  async logout(): Promise<void> {
    this.clearSession();
  }

  async listUsers(): Promise<AuthListResult<PublicUser>> {
    if (!this.requireApprovedTeacher()) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Chỉ giáo viên mới có quyền truy cập danh sách học sinh.',
      };
    }
    const users = this.ensureUsers();
    return {
      ok: true,
      items: users.map(toPublicUser),
    };
  }

  async updateUserStatus(
    userId: string,
    status: UserStatus,
  ): Promise<AuthResult> {
    const teacher = this.requireApprovedTeacher();
    if (!teacher) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Chỉ giáo viên mới có quyền thay đổi trạng thái tài khoản.',
      };
    }

    const users = this.ensureUsers();
    const targetIndex = users.findIndex((u) => u.id === userId);
    if (targetIndex === -1) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Không tìm thấy tài khoản cần cập nhật.',
      };
    }

    const target = users[targetIndex];
    if (target.id === teacher.id && status !== 'approved') {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message:
          'Không thể khóa hoặc từ chối tài khoản giáo viên đang đăng nhập.',
      };
    }

    const now = new Date().toISOString();
    const updatedUser: AuthUser = {
      ...target,
      status,
      approvedAt: status === 'approved' ? now : target.approvedAt,
    };

    const nextUsers = users.map((u, idx) =>
      idx === targetIndex ? updatedUser : u,
    );
    this.saveUsers(nextUsers);

    return {
      ok: true,
      sessionCreated: false,
      user: toPublicUser(updatedUser),
      message: 'Đã cập nhật trạng thái tài khoản.',
    };
  }

  async listInviteCodes(): Promise<AuthListResult<InviteCode>> {
    if (!this.requireApprovedTeacher()) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Chỉ giáo viên mới có quyền xem danh sách mã mời.',
      };
    }
    const invites = this.ensureInvites();
    return {
      ok: true,
      items: invites.map((c) => ({ ...c })),
    };
  }

  async generateInviteCode(
    createdByUserId: string,
  ): Promise<InviteCodeResult> {
    const teacher = this.requireApprovedTeacher();
    if (!teacher || teacher.id !== createdByUserId) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Chỉ giáo viên đang đăng nhập mới có quyền tạo mã mời.',
      };
    }

    const invites = this.ensureInvites();
    const existingCodes = new Set(invites.map((c) => c.code.toUpperCase()));

    let generated = '';
    for (let attempt = 0; attempt < 32; attempt += 1) {
      let suffix = '';
      for (let i = 0; i < 4; i += 1) {
        const index = Math.floor(Math.random() * INVITE_CODE_ALPHABET.length);
        suffix += INVITE_CODE_ALPHABET[index];
      }
      const candidate = `TOAN-${suffix}`;
      const hasForbidden = FORBIDDEN_CODE_FRAGMENTS.some((frag) =>
        candidate.includes(frag),
      );
      if (!hasForbidden && !existingCodes.has(candidate)) {
        generated = candidate;
        break;
      }
    }

    if (!generated) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Không thể tạo mã mời mới lúc này, vui lòng thử lại.',
      };
    }

    const inviteCode: InviteCode = {
      code: generated,
      createdAt: new Date().toISOString(),
      createdBy: teacher.id,
    };

    this.saveInvites([inviteCode, ...invites]);
    return {
      ok: true,
      inviteCode,
    };
  }
}
