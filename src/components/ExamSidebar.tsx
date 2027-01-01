import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCheck,
  Clock,
  FileText,
  Flag,
  LayoutGrid,
  Lock,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type {
  Exam,
  ExamType,
  ExamViewMode,
  GradingResult,
  Question,
  QuestionMarkerMap,
  UploadedFileInfo,
  UserAnswers,
} from '../types/exam';
import { isQuestionAnswered, isQuestionComplete } from '../utils/grading';

type PaletteFilter = 'all' | 'unanswered' | 'review' | 'stuck';

interface ExamSidebarProps {
  exam: Exam;
  examType: ExamType;
  examOrigin: 'upload' | 'practice';
  answers: UserAnswers;
  markers: QuestionMarkerMap;
  viewMode: ExamViewMode;
  activeQuestionId: string | null;
  secondsLeft: number;
  elapsedSeconds: number;
  isReview: boolean;
  gradingResult: GradingResult | null;
  examFile: UploadedFileInfo | null;
  answerKeyFile: UploadedFileInfo | null;
  onJumpToQuestion: (question: Question) => void;
  onOpenSubmitModal: () => void;
  onRetryExam: () => void;
  onBackToUpload: () => void;
  onScrollToResult: () => void;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamSidebar({
  exam,
  examType,
  examOrigin,
  answers,
  markers,
  viewMode,
  activeQuestionId,
  secondsLeft,
  elapsedSeconds,
  isReview,
  gradingResult,
  examFile,
  answerKeyFile,
  onJumpToQuestion,
  onOpenSubmitModal,
  onRetryExam,
  onBackToUpload,
  onScrollToResult,
}: ExamSidebarProps) {
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [paletteFilter, setPaletteFilter] = useState<PaletteFilter>('all');
  const isTsa = examType === 'tsa';

  useEffect(() => {
    if (!mobilePaletteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobilePaletteOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobilePaletteOpen]);

  const totalQuestions = exam.questions.length;
  const answeredCount = exam.questions.reduce(
    (acc, q) => acc + (isQuestionAnswered(q, answers) ? 1 : 0),
    0,
  );
  const unansweredCount = totalQuestions - answeredCount;
  const reviewCount = exam.questions.reduce(
    (acc, q) => acc + (markers[q.id] === 'review' ? 1 : 0),
    0,
  );
  const stuckCount = exam.questions.reduce(
    (acc, q) => acc + (markers[q.id] === 'stuck' ? 1 : 0),
    0,
  );
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  const matchesPaletteFilter = (q: Question): boolean => {
    switch (paletteFilter) {
      case 'unanswered':
        return !isQuestionAnswered(q, answers);
      case 'review':
        return markers[q.id] === 'review';
      case 'stuck':
        return markers[q.id] === 'stuck';
      default:
        return true;
    }
  };

  const timerTone = (() => {
    if (isReview) {
      return {
        box: 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60',
        text: 'text-slate-900 dark:text-white',
        icon: isTsa
          ? 'text-teal-700 dark:text-teal-400'
          : 'text-blue-600 dark:text-blue-400',
        pill: 'text-slate-900 dark:text-slate-100',
      };
    }
    if (secondsLeft < 300) {
      return {
        box: 'border-rose-300 bg-rose-50/80 dark:border-rose-800/90 dark:bg-rose-950/40',
        text: 'text-rose-700 dark:text-rose-300',
        icon: 'text-rose-600 dark:text-rose-400',
        pill: 'text-rose-700 dark:text-rose-300',
      };
    }
    if (secondsLeft < 600) {
      return {
        box: 'border-amber-300 bg-amber-50/80 dark:border-amber-800/90 dark:bg-amber-950/40',
        text: 'text-amber-700 dark:text-amber-300',
        icon: 'text-amber-600 dark:text-amber-400',
        pill: 'text-amber-700 dark:text-amber-300',
      };
    }
    return {
      box: 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900',
      text: 'text-slate-900 dark:text-white',
      icon: isTsa
        ? 'text-teal-700 dark:text-teal-400'
        : 'text-blue-600 dark:text-blue-400',
      pill: 'text-slate-900 dark:text-slate-100',
    };
  })();

  const getQuestionButtonClass = (q: Question) => {
    const isActiveInSingle =
      viewMode === 'single' && activeQuestionId === q.id;
    const activeRing = isActiveInSingle
      ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-900'
      : '';

    if (isReview && gradingResult) {
      const qResult = gradingResult.resultsByQuestionId[q.id];
      switch (qResult?.status) {
        case 'correct':
          return `border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500 ${activeRing}`;
        case 'partial':
          return `border-amber-500 bg-amber-100 text-amber-900 hover:bg-amber-200 dark:border-amber-500/80 dark:bg-amber-950/70 dark:text-amber-200 ${activeRing}`;
        case 'incorrect':
          return `border-rose-600 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500 ${activeRing}`;
        default:
          return `border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 ${activeRing}`;
      }
    }

    const answered = isQuestionAnswered(q, answers);
    const complete = isQuestionComplete(q, answers);

    if (complete) {
      return isTsa
        ? `border-teal-700 bg-teal-700 text-white hover:bg-teal-800 dark:border-teal-500 dark:bg-teal-600 dark:hover:bg-teal-500 ${activeRing}`
        : `border-blue-600 bg-blue-600 text-white hover:bg-blue-700 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500 ${activeRing}`;
    }
    if (answered) {
      return isTsa
        ? `border-teal-400 bg-teal-50 text-teal-800 hover:bg-teal-100 dark:border-teal-500/80 dark:bg-teal-950/60 dark:text-teal-200 ${activeRing}`
        : `border-blue-400 bg-blue-50 text-blue-800 hover:bg-blue-100 dark:border-blue-500/80 dark:bg-blue-950/60 dark:text-blue-200 ${activeRing}`;
    }
    return `border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-500 ${activeRing}`;
  };

  const filterPills: { key: PaletteFilter; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: totalQuestions },
    { key: 'unanswered', label: 'Chưa làm', count: unansweredCount },
    { key: 'review', label: 'Xem lại', count: reviewCount },
    { key: 'stuck', label: 'Chưa làm được', count: stuckCount },
  ];

  const renderPaletteSections = (closeOnSelect: boolean) => {
    const filteredAny = exam.questions.some(matchesPaletteFilter);

    return (
      <div className="space-y-3">
        {/* Quick Status Filter Pills */}
        <div
          role="group"
          aria-label="Lọc nhanh bảng câu hỏi theo trạng thái"
          className="grid grid-cols-2 gap-1.5"
        >
          {filterPills.map((pill) => {
            const active = paletteFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                aria-pressed={active}
                onClick={() => setPaletteFilter(pill.key)}
                className={`inline-flex min-h-8 cursor-pointer items-center justify-between gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? isTsa
                      ? 'border-teal-700 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/70 dark:text-teal-200'
                      : 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/70 dark:text-blue-200'
                    : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{pill.label}</span>
                <span className="shrink-0 font-mono text-[10px] opacity-80">
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        {!filteredAny ? (
          <p className="rounded-xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Không có câu hỏi nào thuộc mục này.
          </p>
        ) : (
          <div
            className={
              closeOnSelect
                ? 'space-y-3'
                : 'sidebar-scroll max-h-[268px] space-y-3 overflow-y-auto pr-1'
            }
          >
            {exam.parts.map((part) => {
              const partQuestions = exam.questions.filter(
                (q) => q.part === part.part && matchesPaletteFilter(q),
              );
              if (partQuestions.length === 0) return null;

              return (
                <div key={part.part}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    <span>
                      {exam.parts.length > 1
                        ? `Phần ${part.roman} · ${part.shortTitle}`
                        : part.shortTitle}
                    </span>
                    <span className="font-mono">{partQuestions.length}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {partQuestions.map((q) => {
                      const marker = markers[q.id];
                      const markerLabel =
                        marker === 'review'
                          ? ' (đánh dấu xem lại)'
                          : marker === 'stuck'
                            ? ' (chưa làm được)'
                            : '';
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            onJumpToQuestion(q);
                            if (closeOnSelect) setMobilePaletteOpen(false);
                          }}
                          aria-label={`Đi tới Câu ${q.number}${markerLabel}`}
                          className={`relative inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 lg:min-h-9 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900 ${getQuestionButtonClass(q)}`}
                        >
                          {q.number}
                          {marker === 'review' && (
                            <span
                              title="Cần xem lại"
                              className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"
                            />
                          )}
                          {marker === 'stuck' && (
                            <span
                              title="Chưa làm được"
                              className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-violet-500 ring-2 ring-white dark:ring-slate-900"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {!isReview ? (
            <>
              <span className="flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 rounded ${
                    isTsa ? 'bg-teal-700' : 'bg-blue-600'
                  }`}
                />
                Đã hoàn thành
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900" />
                Chưa trả lời
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Xem lại
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                Chưa làm được
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-emerald-600" />
                Đúng trọn vẹn
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded border border-amber-500 bg-amber-100 dark:bg-amber-950" />
                Đúng một phần
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-rose-600" />
                Sai
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded border border-dashed border-slate-400 bg-slate-100 dark:bg-slate-900" />
                Chưa trả lời
              </span>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Bảng điều khiển và danh sách câu hỏi"
        className="sidebar-scroll hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto"
      >
        <div className="space-y-3 pb-1">
          {/* Timer / Score card */}
          <div
            className={`rounded-2xl border p-3.5 shadow-xs transition-colors ${timerTone.box}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                <Clock
                  className={`h-4 w-4 ${timerTone.icon}`}
                  aria-hidden="true"
                />
                {isReview ? 'Thời gian làm bài' : 'Thời gian còn lại'}
              </span>
              {!isReview && secondsLeft < 600 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    secondsLeft < 300
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {secondsLeft < 300 ? 'Sắp hết giờ' : '< 10 phút'}
                </span>
              )}
            </div>
            <p
              className={`mt-1 font-mono text-2xl font-bold tracking-tight tabular-nums ${timerTone.text}`}
            >
              {formatClock(isReview ? elapsedSeconds : secondsLeft)}
            </p>
            {!isReview && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                Thời gian quy định ({exam.meta.durationMinutes}p cố định)
              </p>
            )}
            {isReview && gradingResult && (
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2 text-xs dark:border-slate-800">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  Tổng điểm đạt được
                </span>
                <span
                  className={`font-mono text-sm font-bold ${
                    isTsa
                      ? 'text-teal-700 dark:text-teal-400'
                      : 'text-blue-700 dark:text-blue-400'
                  }`}
                >
                  {gradingResult.totalEarned.toFixed(2)} /{' '}
                  {gradingResult.totalMax.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Progress & Palette Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Source / Uploaded files mini pill */}
            {examOrigin === 'practice' ? (
              <div className="mb-2.5 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                  <BookOpen
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isTsa
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {exam.meta.sessionLabel ?? exam.meta.organization}
                    {exam.meta.code ? ` · ${exam.meta.code}` : ''}
                  </span>
                </div>
                <p className="mt-0.5 truncate pl-5 text-slate-500 dark:text-slate-400">
                  {exam.meta.sourceTag ?? 'Kho đề Phòng Luyện Thi'}
                </p>
              </div>
            ) : (
              examFile && (
                <div className="mb-2.5 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                    <FileText
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isTsa
                          ? 'text-teal-600 dark:text-teal-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate" title={examFile.name}>
                      {examFile.name}
                    </span>
                  </div>
                  {answerKeyFile && (
                    <p
                      className="mt-0.5 truncate pl-5 text-slate-500 dark:text-slate-400"
                      title={answerKeyFile.name}
                    >
                      Đáp án: {answerKeyFile.name}
                    </p>
                  )}
                </div>
              )
            )}

            {/* Progress bar */}
            <div className="mb-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Đã làm{' '}
                  <span
                    className={`font-mono ${
                      isTsa
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    {answeredCount}/{totalQuestions}
                  </span>{' '}
                  câu
                </span>
                <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                  {progressPercent}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isTsa
                      ? 'bg-teal-600 dark:bg-teal-500'
                      : 'bg-blue-600 dark:bg-blue-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {(reviewCount > 0 || stuckCount > 0) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-medium">
                  {reviewCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <Flag className="h-3 w-3" aria-hidden="true" />
                      Xem lại: {reviewCount}
                    </span>
                  )}
                  {stuckCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-400">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      Chưa làm được: {stuckCount}
                    </span>
                  )}
                </div>
              )}
            </div>

            {renderPaletteSections(false)}

            {/* Primary CTA */}
            <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {!isReview ? (
                <button
                  type="button"
                  onClick={onOpenSubmitModal}
                  className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                    isTsa
                      ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                      : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                  }`}
                >
                  <CheckCheck className="h-4.5 w-4.5" aria-hidden="true" />
                  Nộp bài
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onRetryExam}
                    className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                      isTsa
                        ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                        : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                    }`}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Làm lại đề này
                  </button>
                  <button
                    type="button"
                    onClick={onBackToUpload}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {examOrigin === 'practice' ? (
                      <>
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        Quay lại Phòng luyện thi
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        Nạp bộ đề mới
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-md lg:hidden dark:border-slate-800/90 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900">
              <Clock
                className={`h-4 w-4 shrink-0 ${timerTone.icon}`}
                aria-hidden="true"
              />
              <span
                className={`font-mono text-sm font-bold tabular-nums ${timerTone.pill}`}
              >
                {formatClock(isReview ? elapsedSeconds : secondsLeft)}
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
              {answeredCount}/{totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobilePaletteOpen(true)}
              aria-label="Mở bảng danh sách câu hỏi"
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-[400px]:inline">Bảng câu hỏi</span>
              <span className="min-[400px]:hidden">Câu hỏi</span>
            </button>

            {!isReview ? (
              <button
                type="button"
                onClick={onOpenSubmitModal}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                  isTsa
                    ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                    : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                }`}
              >
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                Nộp bài
              </button>
            ) : (
              <button
                type="button"
                onClick={onScrollToResult}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white shadow-xs transition-colors ${
                  isTsa
                    ? 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500'
                    : 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                }`}
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                Xem điểm
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Question Palette Drawer */}
      {mobilePaletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-palette-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobilePaletteOpen(false)}
        >
          <div
            className="max-h-[84vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2
                  id="mobile-palette-title"
                  className="text-base font-bold text-slate-900 dark:text-white"
                >
                  Bảng câu hỏi ({answeredCount}/{totalQuestions})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Lọc theo trạng thái hoặc chạm vào số câu để chuyển nhanh
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobilePaletteOpen(false)}
                aria-label="Đóng bảng câu hỏi"
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {renderPaletteSections(true)}
          </div>
        </div>
      )}
    </>
  );
}
