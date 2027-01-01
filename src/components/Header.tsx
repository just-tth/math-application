import { ArrowLeft, FileText, Lock, Moon, Sigma, Sun } from 'lucide-react';
import type { ExamType, UploadedFileInfo } from '../types/exam';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  screen: 'upload' | 'exam' | 'review';
  examType: ExamType;
  durationMinutes: number;
  examTitle: string;
  examFile: UploadedFileInfo | null;
  answerKeyFile: UploadedFileInfo | null;
  onRequestBackToUpload: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  screen,
  examType,
  durationMinutes,
  examTitle,
  examFile,
  answerKeyFile,
  onRequestBackToUpload,
}: HeaderProps) {
  const isInExamOrReview = screen === 'exam' || screen === 'review';
  const isTsa = examType === 'tsa';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800/90 dark:bg-slate-950/90">
      {/* Subtle 2px exam-mode identity accent stripe */}
      <div
        aria-hidden="true"
        className={`h-0.5 w-full transition-colors ${
          isTsa
            ? 'bg-teal-700 dark:bg-teal-500'
            : 'bg-blue-700 dark:bg-blue-500'
        }`}
      />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        {/* Left: Brand */}
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden sm:flex-initial sm:gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-colors sm:h-10 sm:w-10 ${
              isTsa
                ? 'bg-teal-700 dark:bg-teal-600'
                : 'bg-blue-700 dark:bg-blue-600'
            }`}
          >
            <Sigma className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                MathExam
              </span>
              <span
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide sm:text-[11px] ${
                  isTsa
                    ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/80 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300'
                }`}
              >
                {isInExamOrReview && (
                  <Lock
                    className="hidden h-3 w-3 shrink-0 sm:inline-block"
                    aria-hidden="true"
                  />
                )}
                {isTsa ? (
                  <>
                    TSA <span className="hidden sm:inline">HUST </span>·{' '}
                    {durationMinutes}p
                  </>
                ) : (
                  <>
                    THPT <span className="hidden sm:inline">2025 </span>·{' '}
                    {durationMinutes}p
                  </>
                )}
              </span>
            </div>
            {isInExamOrReview && (
              <p className="hidden truncate text-xs text-slate-500 md:block dark:text-slate-400">
                {examTitle}
              </p>
            )}
          </div>
        </div>

        {/* Center: Uploaded files indicator during exam/review */}
        {isInExamOrReview && examFile && (
          <div
            className="hidden max-w-xs items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 xl:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            title={`Đề thi: ${examFile.name}${answerKeyFile ? ` • Đáp án: ${answerKeyFile.name}` : ''}`}
          >
            <FileText
              className={`h-3.5 w-3.5 shrink-0 ${
                isTsa
                  ? 'text-teal-600 dark:text-teal-400'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate font-medium">{examFile.name}</span>
            {answerKeyFile && (
              <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                +Đáp án
              </span>
            )}
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isInExamOrReview && (
            <button
              type="button"
              onClick={onRequestBackToUpload}
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:gap-1.5 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
            >
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Quay lại nạp đề</span>
              <span className="sm:hidden">Nạp đề</span>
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
            className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Sáng</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span className="hidden sm:inline">Tối</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
