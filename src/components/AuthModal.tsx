import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  KeyRound,
  LogIn,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  DEMO_ACCOUNTS,
  type DemoAccountPreset,
} from '../services/localAuthRepository';
import type { PublicUser } from '../types/auth';

export interface AuthModalProps {
  open: boolean;
  initialTab?: 'login' | 'register';
  promptMessage?: string;
  onClose: () => void;
  onAuthSuccess: (user: PublicUser) => void;
}

type FeedbackState =
  | { kind: 'pending'; title: string; detail: string }
  | { kind: 'error'; message: string }
  | null;

export function AuthModal({
  open,
  initialTab = 'login',
  promptMessage,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const { login, register } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  // Login form state
  const [loginContact, setLoginContact] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [fullName, setFullName] = useState('');
  const [regContact, setRegContact] = useState('');
  const [className, setClassName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setFeedback(null);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const switchTab = (nextTab: 'login' | 'register') => {
    setActiveTab(nextTab);
    setFeedback(null);
  };

  const executeLogin = async (contact: string, password: string) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await login({ contact, password });
      if (res.ok && res.sessionCreated) {
        onAuthSuccess(res.user);
        return;
      }
      if (!res.ok) {
        if (res.code === 'PENDING_APPROVAL') {
          setFeedback({
            kind: 'pending',
            title: 'Chờ thầy duyệt',
            detail: res.message,
          });
        } else {
          setFeedback({
            kind: 'error',
            message: res.message,
          });
        }
      }
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Không thể đăng nhập lúc này. Vui lòng thử lại.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    void executeLogin(loginContact, loginPassword);
  };

  const handleDemoLogin = (preset: DemoAccountPreset) => {
    if (isSubmitting) return;
    setLoginContact(preset.contact);
    setLoginPassword(preset.password);
    void executeLogin(preset.contact, preset.password);
  };

  const handleRegisterSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await register({
        fullName,
        contact: regContact,
        className,
        password: regPassword,
        inviteCode: inviteCode.trim() || undefined,
      });

      if (!res.ok) {
        setFeedback({
          kind: 'error',
          message: res.message,
        });
        return;
      }

      if (res.sessionCreated) {
        onAuthSuccess(res.user);
        return;
      }

      setFeedback({
        kind: 'pending',
        title: 'Chờ thầy duyệt',
        detail: res.message,
      });
      setRegPassword('');
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Không thể hoàn tất đăng ký lúc này. Vui lòng thử lại.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="auth-modal-title"
              className="text-base font-bold text-slate-900 sm:text-lg dark:text-white"
            >
              Tài khoản Phòng luyện thi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Đăng nhập hoặc đăng ký để mở khóa toàn bộ ngân hàng đề
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại đăng nhập"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          {/* Contextual Prompt Banner */}
          {promptMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2.5 text-xs font-medium text-blue-900 dark:border-blue-900/70 dark:bg-blue-950/50 dark:text-blue-200">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>{promptMessage}</span>
            </div>
          )}

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Chọn đăng nhập hoặc đăng ký"
            className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => switchTab('login')}
              className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'login'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đăng nhập</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => switchTab('register')}
              className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'register'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đăng ký học sinh</span>
            </button>
          </div>

          {/* Feedback Banners */}
          {feedback?.kind === 'pending' && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{feedback.title}</p>
                  <p className="mt-1 leading-relaxed">{feedback.detail}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="cursor-pointer rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100/60 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
                    >
                      Đóng
                    </button>
                    {activeTab === 'register' && (
                      <button
                        type="button"
                        onClick={() => switchTab('login')}
                        className="cursor-pointer rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500"
                      >
                        Sang Đăng nhập
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {feedback?.kind === 'error' && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Login Form */}
          {activeTab === 'login' ? (
            <div className="mt-4 space-y-4">
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-login-contact"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    SĐT hoặc Email
                  </label>
                  <input
                    id="auth-login-contact"
                    type="text"
                    required
                    value={loginContact}
                    onChange={(e) => setLoginContact(e.target.value)}
                    placeholder="0912345678 hoặc email@mathexam.vn"
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-login-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Mật khẩu
                  </label>
                  <input
                    id="auth-login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Đang xử lý...' : 'Đăng nhập'}</span>
                </button>
              </form>

              {/* Quick Demo Switcher */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Sparkles className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Dùng thử nhanh</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Chọn vai trò mẫu để kiểm tra ngay luồng giáo viên và học sinh:
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {DEMO_ACCOUNTS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleDemoLogin(preset)}
                      title={preset.description}
                      className="flex cursor-pointer flex-col items-start rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700 dark:hover:bg-blue-950/30"
                    >
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {preset.label}
                      </span>
                      <span className="mt-0.5 truncate text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {preset.contact}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="auth-reg-fullname"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Họ tên
                </label>
                <input
                  id="auth-reg-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="auth-reg-contact"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    SĐT hoặc Email
                  </label>
                  <input
                    id="auth-reg-contact"
                    type="text"
                    required
                    value={regContact}
                    onChange={(e) => setRegContact(e.target.value)}
                    placeholder="0912345678 hoặc email"
                    className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-reg-class"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Lớp
                  </label>
                  <input
                    id="auth-reg-class"
                    type="text"
                    required
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="Ví dụ: 12A1"
                    className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-reg-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mật khẩu
                </label>
                <input
                  id="auth-reg-password"
                  type="password"
                  required
                  minLength={4}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Từ 4 ký tự trở lên"
                  className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-reg-invite"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mã mời (không bắt buộc)
                </label>
                <input
                  id="auth-reg-invite"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: CHUYENBG-01"
                  className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                />
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>
                    Có mã mời sẽ kích hoạt ngay; nếu để trống, tài khoản sẽ ở trạng thái Chờ thầy duyệt.
                  </span>
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Đang gửi đăng ký...' : 'Đăng ký tài khoản'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
