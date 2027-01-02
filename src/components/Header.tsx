import {
  ArrowLeft,
  Home,
  Library,
  LogIn,
  LogOut,
  Moon,
  Search,
  ShieldCheck,
  Sigma,
  Sun,
  Upload,
} from 'lucide-react';
import type { ExamType } from '../types/exam';

export type AppScreen =
  | 'home'
  | 'practice'
  | 'upload'
  | 'admin'
  | 'exam'
  | 'review';

export interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  screen: AppScreen;
  examOrigin: 'upload' | 'practice';
  examType: ExamType;
  examTitle: string;
  isAuthenticated: boolean;
  isTeacher: boolean;
  userName?: string;
  userRoleLabel?: string;
  onOpenHome: () => void;
  onOpenPractice: () => void;
  onOpenUpload: () => void;
  onOpenAdmin: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onRequestBackToOrigin: () => void;
  onOpenCommandPalette?: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  screen,
  examOrigin,
  examType,
  examTitle,
  isAuthenticated,
  isTeacher,
  userName,
  userRoleLabel,
  onOpenHome,
  onOpenPractice,
  onOpenUpload,
  onOpenAdmin,
  onOpenAuth,
  onLogout,
  onRequestBackToOrigin,
  onOpenCommandPalette,
}: HeaderProps) {
  const isInExamOrReview = screen === 'exam' || screen === 'review';
  const isTsa = examType === 'tsa';

  const brandContent = (
    <>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-xs transition-colors sm:h-9 sm:w-9 ${
          isTsa
            ? 'bg-teal-700 dark:bg-teal-600'
            : 'bg-blue-700 dark:bg-blue-600'
        }`}
      >
        <Sigma className="h-4.5 w-4.5" aria-hidden="true" />
      </div>
      <div className="min-w-0 text-left">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
            MathExam
          </span>
          <span
            className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
              isTsa
                ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/80 dark:bg-teal-950/60 dark:text-teal-300'
                : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300'
            }`}
          >
            {isTsa ? 'TSA' : 'THPT'}
          </span>
        </div>
        {isInExamOrReview && (
          <p className="hidden truncate text-xs text-slate-500 md:block dark:text-slate-400">
            {examTitle}
          </p>
        )}
      </div>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800/90 dark:bg-slate-950/90">
      <div
        aria-hidden="true"
        className={`h-0.5 w-full transition-colors ${
          isTsa
            ? 'bg-teal-700 dark:bg-teal-500'
            : 'bg-blue-700 dark:bg-blue-500'
        }`}
      />
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        {/* Left: Brand */}
        <div
          className={`flex min-w-0 items-center gap-2 overflow-hidden sm:gap-2.5 ${
            isInExamOrReview ? 'flex-1 sm:flex-initial' : 'shrink-0'
          }`}
        >
          {isInExamOrReview ? (
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              {brandContent}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenHome}
              aria-label="Về trang chủ MathExam"
              className="flex min-w-0 cursor-pointer items-center gap-2 rounded-xl pr-1 text-left transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:gap-2.5"
            >
              {brandContent}
            </button>
          )}
        </div>

        {/* Center: Primary Navigation + Subtle Secondary "Nạp đề" */}
        {!isInExamOrReview && (
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <nav
              aria-label="Điều hướng chính"
              className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                aria-current={screen === 'home' ? 'page' : undefined}
                onClick={onOpenHome}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 sm:text-sm ${
                  screen === 'home'
                    ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Home
                  className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                  aria-hidden="true"
                />
                <span>Trang chủ</span>
              </button>

              <button
                type="button"
                aria-current={screen === 'practice' ? 'page' : undefined}
                onClick={onOpenPractice}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 sm:text-sm ${
                  screen === 'practice'
                    ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Library
                  className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                  aria-hidden="true"
                />
                <span>Phòng luyện</span>
              </button>

              {isTeacher && (
                <button
                  type="button"
                  aria-current={screen === 'admin' ? 'page' : undefined}
                  onClick={onOpenAdmin}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 sm:px-3 sm:text-sm ${
                    screen === 'admin'
                      ? 'bg-white text-teal-800 shadow-2xs ring-1 ring-teal-200/80 dark:bg-slate-800 dark:text-teal-300 dark:ring-teal-800'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <ShieldCheck
                    className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                    aria-hidden="true"
                  />
                  <span>Quản lý lớp</span>
                </button>
              )}
            </nav>

            {isAuthenticated && (
              <button
                type="button"
                aria-current={screen === 'upload' ? 'page' : undefined}
                onClick={onOpenUpload}
                className={`inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-2.5 ${
                  screen === 'upload'
                    ? 'bg-slate-100 text-slate-900 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Nạp đề</span>
              </button>
            )}
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Tìm nhanh (Ctrl+K)"
              title="Tìm nhanh (Ctrl+K)"
              className="hidden min-h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 md:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100"
            >
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                Ctrl K
              </kbd>
            </button>
          )}

          {isInExamOrReview ? (
            <button
              type="button"
              onClick={onRequestBackToOrigin}
              className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:gap-1.5 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              <span>
                {examOrigin === 'practice' ? 'Phòng luyện' : 'Nạp đề'}
              </span>
            </button>
          ) : isAuthenticated ? (
            <div className="flex items-center gap-1.5">
              <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 text-xs lg:inline-flex dark:border-slate-800 dark:bg-slate-900">
                <span className="max-w-32 truncate font-semibold text-slate-800 dark:text-slate-100">
                  {userName}
                </span>
                {userRoleLabel && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      isTeacher
                        ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                        : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                    }`}
                  >
                    {userRoleLabel}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Đăng xuất"
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-700 px-3 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Đăng nhập / Đăng ký</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Chuyển sang giao diện Sáng'
                : 'Chuyển sang giao diện Tối'
            }
            className="inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
