import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { InviteCode, PublicUser, UserStatus } from '../types/auth';

export interface TeacherAdminScreenProps {
  onShowToast?: (title: string, detail?: string) => void;
  onBackToPractice?: () => void;
}

type UserFilter = 'all' | 'pending' | 'approved' | 'blocked';

function formatDateLabel(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function getStatusBadge(status: UserStatus) {
  switch (status) {
    case 'approved':
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          Đã duyệt
        </span>
      );
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300">
          <Clock className="h-3 w-3" aria-hidden="true" />
          Chờ duyệt
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300">
          <XCircle className="h-3 w-3" aria-hidden="true" />
          Từ chối
        </span>
      );
    case 'locked':
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Đã khóa
        </span>
      );
  }
}

export function TeacherAdminScreen({
  onShowToast,
  onBackToPractice,
}: TeacherAdminScreenProps) {
  const {
    currentUser,
    isTeacher,
    listUsers,
    updateUserStatus,
    listInviteCodes,
    generateInviteCode,
  } = useAuth();

  const [users, setUsers] = useState<PublicUser[]>([]);
  const [invites, setInvites] = useState<InviteCode[]>([]);
  const [filter, setFilter] = useState<UserFilter>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isTeacher) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [usersRes, invitesRes] = await Promise.all([
        listUsers(),
        listInviteCodes(),
      ]);

      if (!usersRes.ok) {
        setErrorMessage(usersRes.message);
      } else {
        setUsers(usersRes.items);
      }

      if (!invitesRes.ok) {
        setErrorMessage((prev) => prev ?? invitesRes.message);
      } else {
        setInvites(invitesRes.items);
      }
    } catch {
      setErrorMessage('Không thể tải dữ liệu quản lý lớp lúc này.');
    } finally {
      setIsLoading(false);
    }
  }, [isTeacher, listInviteCodes, listUsers]);

  useEffect(() => {
    if (!isTeacher) return;
    let cancelled = false;
    setIsLoading(true);
    setErrorMessage(null);

    void Promise.all([listUsers(), listInviteCodes()])
      .then(([usersRes, invitesRes]) => {
        if (cancelled) return;
        if (!usersRes.ok) {
          setErrorMessage(usersRes.message);
        } else {
          setUsers(usersRes.items);
        }
        if (!invitesRes.ok) {
          setErrorMessage((prev) => prev ?? invitesRes.message);
        } else {
          setInvites(invitesRes.items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage('Không thể tải dữ liệu quản lý lớp lúc này.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isTeacher, listInviteCodes, listUsers]);

  const counts = useMemo(() => {
    const pending = users.filter((u) => u.status === 'pending').length;
    const approved = users.filter((u) => u.status === 'approved').length;
    const blocked = users.filter(
      (u) => u.status === 'rejected' || u.status === 'locked',
    ).length;
    return {
      all: users.length,
      pending,
      approved,
      blocked,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (filter === 'pending') return u.status === 'pending';
      if (filter === 'approved') return u.status === 'approved';
      if (filter === 'blocked') {
        return u.status === 'rejected' || u.status === 'locked';
      }
      return true;
    });
  }, [filter, users]);

  const handleStatusChange = async (userId: string, nextStatus: UserStatus) => {
    if (busyUserId) return;
    setBusyUserId(userId);
    setErrorMessage(null);
    try {
      const res = await updateUserStatus(userId, nextStatus);
      if (!res.ok) {
        setErrorMessage(res.message);
        onShowToast?.('Không thể cập nhật trạng thái', res.message);
        return;
      }
      setUsers((prev) =>
        prev.map((item) => (item.id === userId ? res.user : item)),
      );
      onShowToast?.('Đã cập nhật tài khoản', `${res.user.fullName}`);
    } catch {
      setErrorMessage('Đã xảy ra lỗi khi cập nhật trạng thái học sinh.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleGenerateInvite = async () => {
    if (!currentUser || isGeneratingCode) return;
    setIsGeneratingCode(true);
    setErrorMessage(null);
    try {
      const res = await generateInviteCode(currentUser.id);
      if (!res.ok) {
        setErrorMessage(res.message);
        onShowToast?.('Không thể tạo mã mời', res.message);
        return;
      }
      setInvites((prev) => [res.inviteCode, ...prev]);
      onShowToast?.('Đã tạo mã mời mới', res.inviteCode.code);
    } catch {
      setErrorMessage('Không thể tạo mã mời lúc này.');
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(code);
        setCopiedCode(code);
        onShowToast?.('Đã sao chép mã mời', code);
        setTimeout(() => {
          setCopiedCode((prev) => (prev === code ? null : prev));
        }, 2000);
        return;
      }
    } catch {
      // Fall back to toast below
    }
    setCopiedCode(code);
    onShowToast?.('Mã mời dùng một lần', `Sao chép mã: ${code}`);
  };

  if (!isTeacher || !currentUser) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            Khu vực dành riêng cho giáo viên
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Vui lòng đăng nhập bằng tài khoản giáo viên để duyệt học sinh và quản lý mã mời.
          </p>
          {onBackToPractice && (
            <button
              type="button"
              onClick={onBackToPractice}
              className="mt-5 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Về Phòng luyện</span>
            </button>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Quản trị giáo viên</span>
          </div>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            Quản lý lớp &amp; Duyệt tài khoản
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={isLoading}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Làm mới</span>
          </button>

          {onBackToPractice && (
            <button
              type="button"
              onClick={onBackToPractice}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phòng luyện</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Student & Account Approval List */}
        <section
          aria-label="Danh sách tài khoản"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Tài khoản học sinh
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {counts.all} tài khoản
            </span>
          </div>

          {/* Filter Tabs */}
          <div
            role="group"
            aria-label="Lọc trạng thái tài khoản"
            className="mt-4 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950"
          >
            {(
              [
                { key: 'all', label: `Tất cả (${counts.all})` },
                { key: 'pending', label: `Chờ duyệt (${counts.pending})` },
                { key: 'approved', label: `Đã duyệt (${counts.approved})` },
                {
                  key: 'blocked',
                  label: `Bị từ chối / Khóa (${counts.blocked})`,
                },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.key)}
                  className={`min-h-8 cursor-pointer rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blue-700 text-white dark:bg-blue-600'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Users List */}
          <div className="mt-4 space-y-3">
            {filteredUsers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Không có tài khoản nào trong mục này.
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isSelf = user.id === currentUser.id;
                const isBusy = busyUserId === user.id;

                return (
                  <article
                    key={user.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {user.fullName}
                        </h3>
                        {getStatusBadge(user.status)}
                        {user.role === 'teacher' && (
                          <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            Giáo viên
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-mono">{user.contact}</span>
                        <span>Lớp: {user.className}</span>
                        <span>Ngày tạo: {formatDateLabel(user.createdAt)}</span>
                      </div>

                      {user.approvedByInviteCode && (
                        <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          Kích hoạt qua mã mời:{' '}
                          <span className="font-mono">
                            {user.approvedByInviteCode}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {isSelf ? (
                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500">
                          Tài khoản hiện tại
                        </span>
                      ) : (
                        <>
                          {user.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(user.id, 'approved')
                                }
                                className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Duyệt</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(user.id, 'rejected')
                                }
                                className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/70 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Từ chối</span>
                              </button>
                            </>
                          )}

                          {user.status === 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(user.id, 'locked')
                              }
                              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Khóa</span>
                            </button>
                          )}

                          {(user.status === 'rejected' ||
                            user.status === 'locked') && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(user.id, 'approved')
                              }
                              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                            >
                              <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Mở khóa / Duyệt</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Right: One-Time Invite Codes */}
        <section
          aria-label="Mã mời dùng một lần"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <KeyRound className="h-4.5 w-4.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Mã mời 1 lần
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Học sinh nhập mã chưa dùng khi đăng ký sẽ được duyệt ngay.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isGeneratingCode}
            onClick={() => void handleGenerateInvite()}
            className="mt-4 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {isGeneratingCode ? 'Đang tạo mã...' : 'Tạo mã mời 1 lần'}
            </span>
          </button>

          <div className="mt-4 space-y-2.5">
            {invites.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Chưa có mã mời nào.
              </div>
            ) : (
              invites.map((item) => {
                const isUsed = Boolean(item.usedByUserId);
                const isCopied = copiedCode === item.code;

                return (
                  <div
                    key={item.code}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                      isUsed
                        ? 'border-slate-200 bg-slate-50/70 opacity-80 dark:border-slate-800 dark:bg-slate-950/50'
                        : 'border-teal-200 bg-teal-50/40 dark:border-teal-900/60 dark:bg-teal-950/25'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-bold tracking-wide text-slate-900 dark:text-white">
                        {item.code}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-400">
                        {isUsed
                          ? `Đã dùng bởi ${item.usedByName ?? item.usedByUserId}`
                          : 'Chưa dùng'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyCode(item.code)}
                      className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
