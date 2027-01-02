export type UserRole = 'teacher' | 'student';
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'locked';

export interface AuthUser {
  id: string;
  fullName: string;
  contact: string;
  className: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  approvedAt?: string;
  approvedByInviteCode?: string;
}

export type PublicUser = Omit<AuthUser, 'passwordHash'>;

export interface InviteCode {
  code: string;
  createdAt: string;
  createdBy: string;
  usedByUserId?: string;
  usedByName?: string;
  usedAt?: string;
}

export interface LoginInput {
  contact: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  contact: string;
  className: string;
  password: string;
  inviteCode?: string;
}

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'PENDING_APPROVAL'
  | 'ACCOUNT_REJECTED'
  | 'ACCOUNT_LOCKED'
  | 'DUPLICATE_CONTACT'
  | 'INVALID_INVITE_CODE'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND';

export type AuthResult =
  | {
      ok: true;
      user: PublicUser;
      sessionCreated: boolean;
      message: string;
    }
  | {
      ok: false;
      code: AuthErrorCode;
      message: string;
      user?: PublicUser;
    };

export type AuthListResult<T> =
  | { ok: true; items: T[] }
  | { ok: false; code: AuthErrorCode; message: string };

export type InviteCodeResult =
  | { ok: true; inviteCode: InviteCode }
  | { ok: false; code: AuthErrorCode; message: string };
