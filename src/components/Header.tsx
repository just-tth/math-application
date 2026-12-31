import { ArrowLeft, FileText, Moon, Sigma, Sun } from 'lucide-react';
import type { UploadedFileInfo } from '../types/exam';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  screen: 'upload' | 'exam' | 'review';
  examTitle: string;
  examFile: UploadedFileInfo | null;
  answerKeyFile: UploadedFileInfo | null;
  onRequestBackToUpload: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  screen,
  examTitle,
  examFile,
  answerKeyFile,
  onRequestBackToUpload,
}: HeaderProps) {
  const isInExamOrReview = screen === 'exam' || screen === 'review';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800/90 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm dark:bg-blue-600">
            <Sigma className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                MathExam
              </span>
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300">
                Demo UI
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
            className="hidden max-w-xs items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 lg:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            title={`Đề thi: ${examFile.name}${answerKeyFile ? ` • Đáp án: ${answerKeyFile.name}` : ''}`}
          >
            <FileText
              className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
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
        <div className="flex shrink-0 items-center gap-2">
          {isInExamOrReview && (
            <button
              type="button"
              onClick={onRequestBackToUpload}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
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
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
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
