import { useEffect } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCheck,
  Flag,
  LogOut,
  X,
} from 'lucide-react';
import type { ExamType } from '../types/exam';

interface SubmitModalProps {
  isOpen: boolean;
  examType: ExamType;
  answeredCount: number;
  incompleteCount: number;
  totalQuestions: number;
  reviewCount: number;
  stuckCount: number;
  onClose: () => void;
  onConfirmSubmit: () => void;
}

export function SubmitModal({
  isOpen,
  examType,
  answeredCount,
  incompleteCount,
  totalQuestions,
  reviewCount,
  stuckCount,
  onClose,
  onConfirmSubmit,
}: SubmitModalProps) {
  const isTsa = examType === 'tsa';
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unansweredCount = totalQuestions - answeredCount;
  const hasWarnings =
    unansweredCount > 0 ||
    incompleteCount > 0 ||
    reviewCount > 0 ||
    stuckCount > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isTsa
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                  : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
              }`}
            >
              <CheckCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="submit-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Xác nhận nộp bài?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sau khi nộp, bài làm sẽ được khóa để chấm điểm chi tiết.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Summary Metrics (2x2 grid for clarity across 4 stats) */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/60">
            <p
              className={`font-mono text-lg font-bold ${
                isTsa
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-blue-700 dark:text-blue-400'
              }`}
            >
              {answeredCount}/{totalQuestions}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Đã trả lời
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/60">
            <p
              className={`font-mono text-lg font-bold ${
                unansweredCount > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {unansweredCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Chưa làm
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/60">
            <p
              className={`font-mono text-lg font-bold ${
                reviewCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {reviewCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Xem lại
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/60">
            <p
              className={`font-mono text-lg font-bold ${
                stuckCount > 0
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {stuckCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Chưa làm được
            </p>
          </div>
        </div>

        {/* Warnings */}
        {hasWarnings && (
          <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200">
            {unansweredCount > 0 && (
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                <span>
                  Bạn vẫn còn{' '}
                  <strong className="font-semibold">
                    {unansweredCount} câu chưa trả lời
                  </strong>
                  .
                </span>
              </div>
            )}
            {incompleteCount > 0 && (
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                <span>
                  Có{' '}
                  <strong className="font-semibold">
                    {incompleteCount} câu nhiều ý
                  </strong>{' '}
                  (Đúng/Sai hoặc Kéo thả) chưa điền đủ tất cả các ý.
                </span>
              </div>
            )}
            {reviewCount > 0 && (
              <div className="flex items-start gap-2">
                <Flag
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                <span>
                  Bạn đang đánh dấu{' '}
                  <strong className="font-semibold">
                    {reviewCount} câu cần xem lại
                  </strong>
                  .
                </span>
              </div>
            )}
            {stuckCount > 0 && (
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400"
                  aria-hidden="true"
                />
                <span>
                  Bạn đang đánh dấu{' '}
                  <strong className="font-semibold">
                    {stuckCount} câu chưa làm được
                  </strong>
                  .
                </span>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Quay lại làm tiếp
          </button>
          <button
            type="button"
            onClick={onConfirmSubmit}
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
              isTsa
                ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
            }`}
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Xác nhận nộp bài
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmLeaveModalProps {
  isOpen: boolean;
  examOrigin: 'upload' | 'practice';
  onClose: () => void;
  onConfirmLeave: () => void;
}

export function ConfirmLeaveModal({
  isOpen,
  examOrigin,
  onClose,
  onConfirmLeave,
}: ConfirmLeaveModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="leave-modal-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Rời khỏi bài thi đang làm?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Các câu trả lời hiện tại sẽ không được lưu nếu bạn{' '}
              {examOrigin === 'practice'
                ? 'quay lại Phòng luyện thi'
                : 'quay lại màn hình nạp đề'}{' '}
              ngay lúc này.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Ở lại làm tiếp
          </button>
          <button
            type="button"
            onClick={onConfirmLeave}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {examOrigin === 'practice'
              ? 'Quay lại Phòng luyện thi'
              : 'Quay lại nạp đề'}
          </button>
        </div>
      </div>
    </div>
  );
}
