import {
  Award,
  CheckCircle2,
  Clock,
  FileSearch,
  Library,
  RotateCcw,
  ShieldCheck,
  TimerOff,
  Upload,
} from 'lucide-react';
import type { ExamType, GradingResult } from '../types/exam';
import { formatClock } from './ExamSidebar';
import { RadialProgress } from './RadialProgress';

interface ResultSummaryProps {
  examType: ExamType;
  examOrigin: 'upload' | 'practice';
  result: GradingResult;
  elapsedSeconds: number;
  wasAutoSubmitted: boolean;
  onViewDetails: () => void;
  onRetryExam: () => void;
  onExitExam: () => void;
}

export function ResultSummary({
  examType,
  examOrigin,
  result,
  elapsedSeconds,
  wasAutoSubmitted,
  onViewDetails,
  onRetryExam,
  onExitExam,
}: ResultSummaryProps) {
  const isTsa = examType === 'tsa';
  const accuracyPercent =
    result.totalMax > 0
      ? Math.round((result.totalEarned / result.totalMax) * 100)
      : 0;

  // Percentage-based performance badge works across both 10.00-pt THPT and 40.00-pt TSA
  const gradeBadge = (() => {
    if (accuracyPercent >= 85) {
      return {
        label: 'Xuất sắc',
        cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30',
      };
    }
    if (accuracyPercent >= 70) {
      return {
        label: 'Khá tốt',
        cls: isTsa
          ? 'bg-teal-50 text-teal-800 ring-teal-600/20 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-500/30'
          : 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-500/30',
      };
    }
    if (accuracyPercent >= 50) {
      return {
        label: 'Đạt yêu cầu',
        cls: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30',
      };
    }
    return {
      label: 'Cần ôn tập thêm',
      cls: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30',
    };
  })();

  return (
    <section
      id="result-summary"
      aria-label="Kết quả bài thi"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Top Hero */}
      <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 md:flex-row md:items-center md:justify-between dark:border-slate-800">
        <div className="flex items-start gap-4 sm:items-center sm:gap-5">
          <div className="hidden sm:block">
            <RadialProgress
              percent={accuracyPercent}
              size={92}
              strokeWidth={8}
              tone={
                accuracyPercent >= 85
                  ? 'emerald'
                  : accuracyPercent >= 70
                    ? isTsa
                      ? 'teal'
                      : 'blue'
                    : accuracyPercent >= 50
                      ? 'amber'
                      : 'rose'
              }
              label={`${accuracyPercent}%`}
              sublabel="Độ chính xác"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isTsa
                  ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                  : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
              }`}
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {isTsa ? 'Hoàn thành bài thi TSA' : 'Hoàn thành bài thi THPT'}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${gradeBadge.cls}`}
            >
              {gradeBadge.label}
            </span>
            {wasAutoSubmitted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300">
                <TimerOff className="h-3.5 w-3.5" aria-hidden="true" />
                Tự động nộp khi hết giờ
              </span>
            )}
            {examOrigin === 'practice' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Đã lưu vào lịch sử luyện thi
              </span>
            )}
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              {result.totalEarned.toFixed(2)}
            </span>
            <span className="font-mono text-lg font-semibold text-slate-400 sm:text-xl dark:text-slate-500">
              / {result.totalMax.toFixed(2)} điểm
            </span>
          </div>

          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {result.scoringMode === 'tsa_all_or_nothing'
              ? 'Quy chế TSA (HUST): Đúng toàn bộ các ý trong câu mới được tính điểm.'
              : 'Quy chế THPT 2025 (Bộ GD&ĐT): Phần II chấm bậc thang 0,10 → 0,25 → 0,50 → 1,00đ.'}
          </p>
          </div>
        </div>

        {/* Metrics Summary */}
        <div className="grid grid-cols-2 gap-3 sm:min-w-[280px]">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Thời gian làm
            </div>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {formatClock(elapsedSeconds)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Đã trả lời
            </div>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
              {result.answeredCount}/{result.totalQuestions}
              <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                câu
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Accuracy progress bar */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-600 dark:text-slate-300">
            Tỉ lệ điểm đạt được
          </span>
          <span
            className={`font-mono ${
              isTsa
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-blue-700 dark:text-blue-400'
            }`}
          >
            {accuracyPercent}%
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isTsa
                ? 'bg-teal-600 dark:bg-teal-500'
                : 'bg-blue-600 dark:bg-blue-500'
            }`}
            style={{ width: `${accuracyPercent}%` }}
          />
        </div>
      </div>

      {/* Breakdown Grid: 3 Parts for THPT vs 5 Question Types for TSA */}
      {!isTsa ? (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {result.partBreakdown.map((part) => {
            const pct =
              part.max > 0 ? Math.round((part.earned / part.max) * 100) : 0;
            return (
              <div
                key={part.part}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-blue-700 uppercase dark:text-blue-400">
                      Phần {part.roman}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {part.earned.toFixed(2)} / {part.max.toFixed(2)}đ
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {part.title.replace(/^Phần\s+[IVX]+\.\s*/i, '')}
                  </p>
                </div>

                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-medium">
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {part.correctCount} đúng
                    </span>
                    {part.partialCount > 0 && (
                      <span className="text-amber-700 dark:text-amber-400">
                        · {part.partialCount} một phần
                      </span>
                    )}
                    {part.incorrectCount > 0 && (
                      <span className="text-rose-700 dark:text-rose-400">
                        · {part.incorrectCount} sai
                      </span>
                    )}
                    {part.unansweredCount > 0 && (
                      <span className="text-slate-500 dark:text-slate-400">
                        · {part.unansweredCount} trống
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {result.typeBreakdown.map((item) => {
            const pct =
              item.max > 0 ? Math.round((item.earned / item.max) * 100) : 0;
            return (
              <div
                key={item.type}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div>
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                    {item.label}
                  </span>
                  <p className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-white">
                    {item.earned.toFixed(2)} / {item.max.toFixed(2)}đ
                  </p>
                </div>

                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-teal-600 dark:bg-teal-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1 text-[11px] font-medium">
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {item.correctCount} đúng
                    </span>
                    {item.incorrectCount > 0 && (
                      <span className="text-rose-700 dark:text-rose-400">
                        · {item.incorrectCount} sai
                      </span>
                    )}
                    {item.unansweredCount > 0 && (
                      <span className="text-slate-500 dark:text-slate-400">
                        · {item.unansweredCount} trống
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <button
          type="button"
          onClick={onViewDetails}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            isTsa
              ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
              : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
          }`}
        >
          <FileSearch className="h-4 w-4" aria-hidden="true" />
          Xem chi tiết từng câu
        </button>

        <button
          type="button"
          onClick={onRetryExam}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Làm lại đề này
        </button>

        <button
          type="button"
          onClick={onExitExam}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {examOrigin === 'practice' ? (
            <>
              <Library className="h-4 w-4" aria-hidden="true" />
              Quay lại Phòng luyện thi
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Nạp bộ đề mới
            </>
          )}
        </button>
      </div>
    </section>
  );
}
