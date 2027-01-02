import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Cpu,
  GraduationCap,
  Lock,
  LogIn,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_BANK_EXAMS,
  EXAM_BANKS_BY_TYPE,
  getMinimalSetLabel,
} from '../data/exams';
import type { Exam, ExamType, PracticeHistoryMap } from '../types/exam';
import { computePracticeStats } from '../utils/practiceStorage';
import { formatClock } from './ExamSidebar';

type PracticeStatusFilter = 'all' | 'todo' | 'done';

export interface PracticeHubScreenProps {
  activeTrack: ExamType;
  onChangeTrack: (track: ExamType) => void;
  history: PracticeHistoryMap;
  hasFullAccess: boolean;
  onStartExam: (exam: Exam) => void;
  onRequestAuth: (reason?: string) => void;
  onClearHistory: () => void;
}

export function PracticeHubScreen({
  activeTrack,
  onChangeTrack,
  history,
  hasFullAccess,
  onStartExam,
  onRequestAuth,
  onClearHistory,
}: PracticeHubScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PracticeStatusFilter>('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const isTsa = activeTrack === 'tsa';
  const roomName = isTsa ? 'Phòng luyện TSA' : 'Phòng luyện THPT';
  const stats = useMemo(
    () => computePracticeStats(history, ALL_BANK_EXAMS),
    [history],
  );
  const trackExams = EXAM_BANKS_BY_TYPE[activeTrack];

  const trackCompletedCount = useMemo(
    () =>
      trackExams.filter((e) => (history[e.meta.id]?.attempts ?? 0) > 0).length,
    [history, trackExams],
  );
  const trackTodoCount = trackExams.length - trackCompletedCount;

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trackExams.filter((exam) => {
      const done = (history[exam.meta.id]?.attempts ?? 0) > 0;
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;

      if (!q) return true;
      const num = exam.meta.setNumber ?? 1;
      const numPad = String(num).padStart(2, '0');
      const haystack = `đề số ${numPad} đề số ${num} đề ${numPad} đề ${num} de ${numPad} de ${num} ${roomName}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [history, roomName, searchQuery, statusFilter, trackExams]);

  const totalCompleted = stats.completedThptCount + stats.completedTsaCount;
  const totalBankCount = stats.totalThptCount + stats.totalTsaCount;

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact Header + Personal Stats */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          Phòng luyện thi
        </h1>

        <div
          aria-label="Thống kê cá nhân"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400"
        >
          <span>
            Đã làm{' '}
            <strong className="font-mono text-slate-900 dark:text-white">
              {totalCompleted}/{totalBankCount}
            </strong>
          </span>
          <span>
            TB THPT{' '}
            <strong className="font-mono text-blue-700 dark:text-blue-400">
              {stats.avgThptScore !== null ? stats.avgThptScore.toFixed(2) : '—'}
            </strong>
          </span>
          <span>
            TB TSA{' '}
            <strong className="font-mono text-teal-700 dark:text-teal-400">
              {stats.avgTsaScore !== null ? stats.avgTsaScore.toFixed(2) : '—'}
            </strong>
          </span>
          {stats.totalAttempts > 0 &&
            (confirmClearOpen ? (
              <span className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClearOpen(false);
                  }}
                  className="cursor-pointer rounded-md bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700"
                >
                  Xóa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(false)}
                  className="cursor-pointer rounded-md border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  Hủy
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-slate-500 transition-colors hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Xóa lịch sử
              </button>
            ))}
        </div>
      </div>

      {/* Concise 1-line Guest Demo Banner */}
      {!hasFullAccess && (
        <div
          role="note"
          className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-blue-900 sm:flex-row sm:items-center dark:border-blue-900/70 dark:bg-blue-950/35 dark:text-blue-200"
        >
          <div className="flex items-center gap-2 font-medium">
            <Lock className="h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <span>
              Chế độ Demo: mở khóa Đề số 01 THPT &amp; TSA. Đăng nhập để mở toàn bộ đề.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRequestAuth(
                'Đăng nhập tài khoản đã duyệt để mở toàn bộ 16 đề.',
              )
            }
            className="inline-flex min-h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đăng nhập / Đăng ký</span>
          </button>
        </div>
      )}

      {/* 2 Exam Track Tabs (THPT vs TSA) */}
      <section aria-label="Chọn phòng luyện" className="mt-5">
        <div
          role="tablist"
          aria-label="Chọn phòng luyện THPT hoặc TSA"
          className="grid grid-cols-2 gap-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'thpt'}
            onClick={() => onChangeTrack('thpt')}
            className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTrack === 'thpt'
                ? 'border-blue-700 bg-blue-50/70 shadow-2xs dark:border-blue-500 dark:bg-blue-950/40'
                : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  activeTrack === 'thpt'
                    ? 'bg-blue-700 text-white dark:bg-blue-600'
                    : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
                }`}
              >
                <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <span className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                Phòng luyện THPT
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
              {EXAM_BANKS_BY_TYPE.thpt.length} đề
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'tsa'}
            onClick={() => onChangeTrack('tsa')}
            className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              activeTrack === 'tsa'
                ? 'border-teal-700 bg-teal-50/70 shadow-2xs dark:border-teal-500 dark:bg-teal-950/40'
                : 'border-slate-200 bg-white hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  activeTrack === 'tsa'
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                }`}
              >
                <Cpu className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <span className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                Phòng luyện TSA
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
              {EXAM_BANKS_BY_TYPE.tsa.length} đề
            </span>
          </button>
        </div>
      </section>

      {/* Search & Status Filter Bar */}
      <section
        aria-label="Tìm kiếm và lọc đề"
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm số đề..."
            aria-label="Tìm theo số đề"
            className="min-h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute top-1/2 right-1 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Lọc theo trạng thái"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          {(
            [
              { key: 'all', label: `Tất cả (${trackExams.length})` },
              { key: 'todo', label: `Chưa làm (${trackTodoCount})` },
              { key: 'done', label: `Đã xong (${trackCompletedCount})` },
            ] as const
          ).map((pill) => {
            const active = statusFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(pill.key)}
                className={`min-h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? isTsa
                      ? 'bg-teal-700 text-white dark:bg-teal-600'
                      : 'bg-blue-700 text-white dark:bg-blue-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Minimal Exam Cards Grid */}
      <section aria-label="Danh sách đề luyện thi" className="mt-5">
        {filteredExams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Không tìm thấy đề phù hợp.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="mt-3 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredExams.map((exam) => {
              const entry = history[exam.meta.id];
              const isCompleted = Boolean(entry && entry.attempts > 0);
              const isLocked = !hasFullAccess && (exam.meta.setNumber ?? 1) !== 1;
              const setLabel = getMinimalSetLabel(exam);

              return (
                <article
                  key={exam.meta.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 shadow-2xs transition-all ${
                    isLocked
                      ? 'border-slate-200/90 bg-slate-50/70 opacity-75 dark:border-slate-800/80 dark:bg-slate-900/60'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {setLabel}
                      </h2>
                      {isLocked ? (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Đã khóa
                        </span>
                      ) : isCompleted ? (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          Đã xong
                        </span>
                      ) : (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          Chưa làm
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {roomName}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {!isLocked && entry && entry.attempts > 0 && (
                      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-1.5 text-[11px] dark:border-emerald-900/70 dark:bg-emerald-950/25">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span className="font-mono">
                              {entry.bestScore.toFixed(2)}/
                              {entry.maxScore.toFixed(2)}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatClock(entry.lastElapsedSeconds)}
                          </span>
                        </div>
                      </div>
                    )}

                    {isLocked ? (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestAuth(
                            'Đăng nhập tài khoản đã duyệt để mở toàn bộ 16 đề.',
                          )
                        }
                        className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-blue-600 dark:hover:text-blue-300"
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Đăng nhập để mở
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartExam(exam)}
                        className={`inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white shadow-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                          isTsa
                            ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                            : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            Làm lại
                          </>
                        ) : (
                          <>
                            Làm bài
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
