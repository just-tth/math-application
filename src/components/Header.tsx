import {
  ArrowLeft,
  Library,
  Moon,
  Search,
  Sigma,
  Sun,
  Upload,
} from 'lucide-react';
import type { ExamType } from '../types/exam';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  screen: 'upload' | 'practice' | 'exam' | 'review';
  examOrigin: 'upload' | 'practice';
  examType: ExamType;
  examTitle: string;
  onSwitchWorkspace: (target: 'upload' | 'practice') => void;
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
  onSwitchWorkspace,
  onRequestBackToOrigin,
  onOpenCommandPalette,
}: HeaderProps) {
  const isInExamOrReview = screen === 'exam' || screen === 'review';
  const isTsa = examType === 'tsa';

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
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-xs transition-colors sm:h-9 sm:w-9 ${
              isTsa
                ? 'bg-teal-700 dark:bg-teal-600'
                : 'bg-blue-700 dark:bg-blue-600'
            }`}
          >
            <Sigma className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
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
        </div>

        {/* Center: 2-Tab Workspace Switcher */}
        {!isInExamOrReview && (
          <nav
            aria-label="Chuyển không gian làm việc"
            className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              aria-current={screen === 'upload' ? 'page' : undefined}
              onClick={() => onSwitchWorkspace('upload')}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm ${
                screen === 'upload'
                  ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Upload
                className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                aria-hidden="true"
              />
              <span>Nạp đề</span>
            </button>

            <button
              type="button"
              aria-current={screen === 'practice' ? 'page' : undefined}
              onClick={() => onSwitchWorkspace('practice')}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm ${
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
          </nav>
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
          {isInExamOrReview && (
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
