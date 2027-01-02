import type {
  AuthListResult,
  AuthResult,
  InviteCode,
  InviteCodeResult,
  LoginInput,
  PublicUser,
  RegisterInput,
  UserStatus,
} from '../types/auth';
import { LocalStorageAuthRepository } from './localAuthRepository';

export interface AuthRepository {
  getCurrentUserSync?(): PublicUser | null;
  getCurrentUser(): Promise<PublicUser | null>;
  login(input: LoginInput): Promise<AuthResult>;
  register(input: RegisterInput): Promise<AuthResult>;
  logout(): Promise<void>;
  listUsers(): Promise<AuthListResult<PublicUser>>;
  updateUserStatus(userId: string, status: UserStatus): Promise<AuthResult>;
  listInviteCodes(): Promise<AuthListResult<InviteCode>>;
  generateInviteCode(createdByUserId: string): Promise<InviteCodeResult>;
}

let activeRepository: AuthRepository | null = null;

export function getAuthRepository(): AuthRepository {
  if (!activeRepository) {
    activeRepository = new LocalStorageAuthRepository();
  }
  return activeRepository;
}

export function setAuthRepository(repository: AuthRepository): void {
  activeRepository = repository;
}

export const authRepository: AuthRepository = getAuthRepository();
