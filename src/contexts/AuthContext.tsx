import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getAuthRepository, type AuthRepository } from '../services/authRepository';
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

export interface AuthContextValue {
  currentUser: PublicUser | null;
  isAuthReady: boolean;
  isAuthenticated: boolean;
  isTeacher: boolean;
  login: (input: LoginInput) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<PublicUser | null>;
  listUsers: () => Promise<AuthListResult<PublicUser>>;
  updateUserStatus: (userId: string, status: UserStatus) => Promise<AuthResult>;
  listInviteCodes: () => Promise<AuthListResult<InviteCode>>;
  generateInviteCode: (createdByUserId?: string) => Promise<InviteCodeResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children?: ReactNode;
  repository?: AuthRepository;
  initialUser?: PublicUser | null;
}

export function AuthProvider({
  children,
  repository,
  initialUser,
}: AuthProviderProps) {
  const repo = useMemo(() => repository ?? getAuthRepository(), [repository]);

  const [currentUser, setCurrentUser] = useState<PublicUser | null>(() => {
    if (initialUser !== undefined) {
      return initialUser;
    }
    if (typeof repo.getCurrentUserSync === 'function') {
      return repo.getCurrentUserSync();
    }
    return null;
  });

  const [isAuthReady, setIsAuthReady] = useState<boolean>(() => {
    if (initialUser !== undefined) {
      return true;
    }
    return typeof repo.getCurrentUserSync === 'function';
  });

  useEffect(() => {
    if (initialUser !== undefined) {
      setCurrentUser(initialUser);
      setIsAuthReady(true);
      return;
    }

    if (typeof repo.getCurrentUserSync === 'function') {
      setCurrentUser(repo.getCurrentUserSync());
      setIsAuthReady(true);
      return;
    }

    let cancelled = false;
    void repo
      .getCurrentUser()
      .then((user) => {
        if (!cancelled) {
          setCurrentUser(user);
          setIsAuthReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCurrentUser(null);
          setIsAuthReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialUser, repo]);

  const refreshUser = useCallback(async () => {
    const user = await repo.getCurrentUser();
    setCurrentUser(user);
    setIsAuthReady(true);
    return user;
  }, [repo]);

  const login = useCallback(
    async (input: LoginInput) => {
      const result = await repo.login(input);
      if (result.ok && result.sessionCreated) {
        setCurrentUser(result.user);
        setIsAuthReady(true);
      }
      return result;
    },
    [repo],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const result = await repo.register(input);
      if (result.ok && result.sessionCreated) {
        setCurrentUser(result.user);
        setIsAuthReady(true);
      }
      return result;
    },
    [repo],
  );

  const logout = useCallback(async () => {
    await repo.logout();
    setCurrentUser(null);
  }, [repo]);

  const listUsers = useCallback(() => repo.listUsers(), [repo]);

  const updateUserStatus = useCallback(
    async (userId: string, status: UserStatus) => {
      const result = await repo.updateUserStatus(userId, status);
      if (result.ok && currentUser && result.user.id === currentUser.id) {
        if (result.user.status !== 'approved') {
          await repo.logout();
          setCurrentUser(null);
        } else {
          setCurrentUser(result.user);
        }
      }
      return result;
    },
    [currentUser, repo],
  );

  const listInviteCodes = useCallback(() => repo.listInviteCodes(), [repo]);

  const generateInviteCode = useCallback(
    (createdByUserId?: string) => {
      const creatorId = createdByUserId ?? currentUser?.id ?? '';
      return repo.generateInviteCode(creatorId);
    },
    [currentUser, repo],
  );

  const isAuthenticated =
    currentUser !== null && currentUser.status === 'approved';
  const isTeacher = isAuthenticated && currentUser.role === 'teacher';

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      isAuthReady,
      isAuthenticated,
      isTeacher,
      login,
      register,
      logout,
      refreshUser,
      listUsers,
      updateUserStatus,
      listInviteCodes,
      generateInviteCode,
    }),
    [
      currentUser,
      isAuthReady,
      isAuthenticated,
      isTeacher,
      login,
      register,
      logout,
      refreshUser,
      listUsers,
      updateUserStatus,
      listInviteCodes,
      generateInviteCode,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
