import { CheckCircle2, Info, Sparkles, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'accent';
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Thông báo nhanh"
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2 lg:bottom-5"
    >
      {toasts.map((toast) => {
        const tone = toast.tone ?? 'info';
        const Icon =
          tone === 'success'
            ? CheckCircle2
            : tone === 'accent'
              ? Sparkles
              : Info;
        const iconClass =
          tone === 'success'
            ? 'text-emerald-600 dark:text-emerald-400'
            : tone === 'accent'
              ? 'text-teal-600 dark:text-teal-400'
              : 'text-blue-600 dark:text-blue-400';

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 text-xs font-medium text-slate-800 shadow-lg backdrop-blur-md transition-all dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Đóng thông báo"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
