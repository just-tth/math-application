import { useRef } from 'react';
import { Minimize2, NotebookPen, Trash2 } from 'lucide-react';
import type { ExamType } from '../types/exam';

interface ScratchpadPanelProps {
  isOpen: boolean;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  isReview: boolean;
  examType: ExamType;
}

const MATH_SYMBOLS = ['π', '√', '≤', '≥', '≠', '±', '∞', '∫', '→'];

export function ScratchpadPanel({
  isOpen,
  value,
  onChange,
  onClose,
  isReview,
  examType,
}: ScratchpadPanelProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isTsa = examType === 'tsa';

  if (!isOpen) return null;

  const handleInsertSymbol = (symbol: string) => {
    if (isReview) return;
    const el = textareaRef.current;
    if (!el) {
      onChange(value + symbol);
      return;
    }

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const nextValue = value.slice(0, start) + symbol + value.slice(end);
    onChange(nextValue);

    window.requestAnimationFrame(() => {
      el.focus();
      const caret = start + symbol.length;
      el.setSelectionRange(caret, caret);
    });
  };

  return (
    <aside
      aria-label="Giấy nháp nhanh"
      className="fixed inset-x-3 bottom-20 z-40 flex flex-col rounded-2xl border border-slate-300 bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:w-96 lg:bottom-6 dark:border-slate-700 dark:bg-slate-900"
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 rounded-t-2xl border-b px-4 py-2.5 ${
          isTsa
            ? 'border-teal-200/80 bg-teal-50/80 dark:border-teal-900/70 dark:bg-teal-950/50'
            : 'border-blue-200/80 bg-blue-50/80 dark:border-blue-900/70 dark:bg-blue-950/50'
        }`}
      >
        <div className="flex items-center gap-2">
          <NotebookPen
            className={`h-4 w-4 ${
              isTsa
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-blue-700 dark:text-blue-400'
            }`}
            aria-hidden="true"
          />
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            Giấy nháp nhanh
          </span>
          {isReview && (
            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Chỉ đọc
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!isReview && value.length > 0 && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Xóa toàn bộ giấy nháp"
              title="Xóa nháp"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Thu gọn giấy nháp"
            title="Thu gọn (giữ nguyên nội dung)"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Quick Math Symbol Bar */}
      {!isReview && (
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
          {MATH_SYMBOLS.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => handleInsertSymbol(sym)}
              aria-label={`Chèn ký hiệu ${sym}`}
              className="inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2 font-mono text-sm font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-slate-800"
            >
              {sym}
            </button>
          ))}
        </div>
      )}

      {/* Textarea */}
      <div className="p-3">
        <textarea
          ref={textareaRef}
          rows={6}
          readOnly={isReview}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            isReview
              ? 'Không có ghi chú nháp trong bài làm này.'
              : 'Ghi nhanh công thức, biến đổi trung gian hoặc loại trừ đáp án...'
          }
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-3 font-mono text-sm leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-xs placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400"
        />
        <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
          Thu gọn không làm mất nội dung nháp trong suốt buổi thi.
        </p>
      </div>
    </aside>
  );
}
