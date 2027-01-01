import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  FileText,
  FolderOpen,
  GraduationCap,
  History,
  Image as ImageIcon,
  Library,
  Lock,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_BANK_EXAMS,
  CATALOGS_BY_TYPE,
  EXAM_BANKS_BY_TYPE,
  getBankExamById,
} from '../data/exams';
import type { Exam, ExamType, PracticeHistoryMap } from '../types/exam';
import { computePracticeStats } from '../utils/practiceStorage';
import { formatClock } from './ExamSidebar';
import { RadialProgress } from './RadialProgress';

type PracticeStatusFilter = 'all' | 'todo' | 'done';

interface PracticeHubScreenProps {
  activeTrack: ExamType;
  onChangeTrack: (track: ExamType) => void;
  history: PracticeHistoryMap;
  onStartExam: (exam: Exam) => void;
  onClearHistory: () => void;
  onSwitchToUpload: () => void;
}

interface FormatSummaryChip {
  key: string;
  label: string;
  highlight?: boolean;
}

function getExamFormatChips(exam: Exam): FormatSummaryChip[] {
  let mcq = 0;
  let multiSelect = 0;
  let trueFalse = 0;
  let shortAnswer = 0;
  let multiBlankCount = 0;
  let dragDrop = 0;

  for (const q of exam.questions) {
    switch (q.type) {
      case 'mcq':
        mcq += 1;
        break;
      case 'multi_select':
        multiSelect += 1;
        break;
      case 'true_false':
        trueFalse += 1;
        break;
      case 'short_answer':
        shortAnswer += 1;
        if (q.blanks && q.blanks.length > 0) {
          multiBlankCount += 1;
        }
        break;
      case 'drag_drop':
        dragDrop += 1;
        break;
    }
  }

  const chips: FormatSummaryChip[] = [];
  if (mcq > 0) chips.push({ key: 'mcq', label: `${mcq} ABCD` });
  if (multiSelect > 0) {
    chips.push({
      key: 'multi_select',
      label: `${multiSelect} Chọn nhiều đáp án`,
      highlight: true,
    });
  }
  if (trueFalse > 0) {
    chips.push({
      key: 'true_false',
      label:
        exam.meta.examType === 'tsa'
          ? `${trueFalse} Đúng/Sai (2–4 ý)`
          : `${trueFalse} Đúng/Sai (4 ý)`,
    });
  }
  if (shortAnswer > 0) {
    chips.push({
      key: 'short_answer',
      label:
        multiBlankCount > 0
          ? `${shortAnswer} Trả lời ngắn (${multiBlankCount} câu 2 ô)`
          : `${shortAnswer} Trả lời ngắn`,
    });
  }
  if (dragDrop > 0) {
    chips.push({ key: 'drag_drop', label: `${dragDrop} Kéo thả` });
  }
  return chips;
}

export function PracticeHubScreen({
  activeTrack,
  onChangeTrack,
  history,
  onStartExam,
  onClearHistory,
  onSwitchToUpload,
}: PracticeHubScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PracticeStatusFilter>('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [showFullCatalog, setShowFullCatalog] = useState(false);

  const isTsa = activeTrack === 'tsa';
  const activeCatalog = CATALOGS_BY_TYPE[activeTrack];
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
      const haystack = [
        exam.meta.title,
        exam.meta.code ?? '',
        exam.meta.sessionLabel ?? '',
        exam.meta.sourcePdfName ?? '',
        `đề ${exam.meta.setNumber ?? ''}`,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [history, searchQuery, statusFilter, trackExams]);

  const totalCompleted = stats.completedThptCount + stats.completedTsaCount;
  const totalBankCount = stats.totalThptCount + stats.totalTsaCount;

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Dedicated Practice Hub Hero */}
      <section
        className={`academic-hero-grid relative overflow-hidden rounded-3xl border px-5 py-7 shadow-2xs transition-colors sm:px-8 sm:py-9 ${
          isTsa
            ? 'border-teal-200/80 bg-gradient-to-b from-teal-50/70 via-white/95 to-white dark:border-teal-900/60 dark:from-teal-950/35 dark:via-slate-900/95 dark:to-slate-900'
            : 'border-blue-200/80 bg-gradient-to-b from-blue-50/70 via-white/95 to-white dark:border-blue-900/60 dark:from-blue-950/35 dark:via-slate-900/95 dark:to-slate-900'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${
              isTsa
                ? 'border-teal-200 bg-white/90 text-teal-800 dark:border-teal-800/80 dark:bg-teal-950/70 dark:text-teal-300'
                : 'border-blue-200 bg-white/90 text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/70 dark:text-blue-300'
            }`}
          >
            <Library className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Kho đề <span className="font-mono">kho-de/</span> · Đồng bộ từ Dạy
            Thêm ({activeCatalog.readySets}/{activeCatalog.totalSets} đề sẵn
            sàng)
          </span>

          <button
            type="button"
            onClick={onSwitchToUpload}
            className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            Quay về Web Nạp Đề Từ File
          </button>
        </div>

        <div className="mt-5 max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Phòng Luyện Thi Toán THPT 2025 &amp; TSA
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Kho đề chuẩn hóa trực tiếp từ bộ đề thật{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
              bo-de-toan-thpt-tsa
            </span>
            : đầy đủ hình vẽ SVG, bảng biến thiên, đề thi{' '}
            <strong className="font-semibold text-blue-700 dark:text-blue-400">
              THPT 22 câu / 90 phút
            </strong>{' '}
            và{' '}
            <strong className="font-semibold text-teal-700 dark:text-teal-400">
              TSA HUST 40 câu / 60 phút
            </strong>{' '}
            cùng bộ công cụ phòng thi và lưu lịch sử điểm cá nhân.
          </p>
        </div>
      </section>

      {/* Personal Progress Stats (4 cards) */}
      <section
        aria-label="Thống kê luyện thi cá nhân"
        className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Đề đã hoàn thành</span>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              {totalCompleted}
              <span className="text-base font-semibold text-slate-400">
                /{totalBankCount}
              </span>
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              THPT {stats.completedThptCount}/{stats.totalThptCount} · TSA{' '}
              {stats.completedTsaCount}/{stats.totalTsaCount}
            </p>
          </div>
          <div className="hidden sm:block">
            <RadialProgress
              percent={
                totalBankCount > 0
                  ? Math.round((totalCompleted / totalBankCount) * 100)
                  : 0
              }
              size={64}
              strokeWidth={6}
              tone={isTsa ? 'teal' : 'blue'}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Điểm TB THPT</span>
            <GraduationCap
              className="h-4 w-4 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-blue-700 dark:text-blue-400">
            {stats.avgThptScore !== null ? stats.avgThptScore.toFixed(2) : '—'}
            <span className="ml-1 text-sm font-semibold text-slate-400">
              /10
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Tính theo điểm cao nhất mỗi đề
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Điểm TB TSA</span>
            <Cpu
              className="h-4 w-4 text-teal-700 dark:text-teal-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-teal-700 dark:text-teal-400">
            {stats.avgTsaScore !== null ? stats.avgTsaScore.toFixed(2) : '—'}
            <span className="ml-1 text-sm font-semibold text-slate-400">
              /40
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Quy chuẩn 40 câu · All-or-Nothing
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Tổng lượt làm</span>
              <History
                className="h-4 w-4 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalAttempts}
            </p>
          </div>

          <div className="mt-1">
            {stats.totalAttempts > 0 ? (
              confirmClearOpen ? (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClearOpen(false);
                    }}
                    className="cursor-pointer rounded-md bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700"
                  >
                    Xác nhận xóa
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(false)}
                    className="cursor-pointer rounded-md border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 transition-colors hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Xóa lịch sử
                </button>
              )
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Lưu tự động trên trình duyệt
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 2 Exam Track Tabs (THPT vs TSA) */}
      <section aria-label="Chọn hệ kỳ thi luyện tập" className="mt-7">
        <div
          role="tablist"
          aria-label="Chọn kỳ thi THPT hoặc TSA"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'thpt'}
            onClick={() => onChangeTrack('thpt')}
            className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeTrack === 'thpt'
                ? 'border-blue-700 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/40'
                : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  activeTrack === 'thpt'
                    ? 'bg-blue-700 text-white dark:bg-blue-600'
                    : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
                }`}
              >
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  THPT Quốc gia — Toán 2025
                </p>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {EXAM_BANKS_BY_TYPE.thpt.length} đề thật · 22 câu · 90 phút ·
                  10,00đ
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-1 font-mono text-xs font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              Bộ GD&amp;ĐT
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'tsa'}
            onClick={() => onChangeTrack('tsa')}
            className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              activeTrack === 'tsa'
                ? 'border-teal-700 bg-teal-50/70 shadow-xs dark:border-teal-500 dark:bg-teal-950/40'
                : 'border-slate-200 bg-white hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  activeTrack === 'tsa'
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                }`}
              >
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  TSA — Tư duy Toán học (HUST)
                </p>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {EXAM_BANKS_BY_TYPE.tsa.length} đề thật · 40 câu · 60 phút ·
                  40,00đ
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-teal-100 px-2.5 py-1 font-mono text-xs font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
              ĐHBK HN
            </span>
          </button>
        </div>

        {/* Track Official Rule Banner */}
        <div
          className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
            isTsa
              ? 'border-teal-200/90 bg-teal-50/60 text-teal-950 dark:border-teal-900/70 dark:bg-teal-950/30 dark:text-teal-200'
              : 'border-blue-200/90 bg-blue-50/60 text-blue-950 dark:border-blue-900/70 dark:bg-blue-950/30 dark:text-blue-200'
          }`}
        >
          <ShieldCheck
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              isTsa
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-blue-700 dark:text-blue-400'
            }`}
            aria-hidden="true"
          />
          {!isTsa ? (
            <p>
              <strong className="font-semibold">
                Quy chế THPT 2025 (Bộ GD&amp;ĐT):
              </strong>{' '}
              22 câu · <strong>90 phút cố định</strong> · 3 Phần (12 câu ABCD
              × 0,25đ · 4 câu Đúng/Sai 4 ý chấm bậc thang 0,1→0,25→0,5→1,0đ · 6
              câu Trả lời ngắn × 0,50đ) · Thang <strong>10,00 điểm</strong>.
            </p>
          ) : (
            <p>
              <strong className="font-semibold">
                Quy chế TSA (ĐHBK Hà Nội):
              </strong>{' '}
              40 câu liên tục · <strong>60 phút cố định</strong> · 1,00đ/câu ·
              Thang <strong>40,00 điểm</strong> · Đủ các dạng thi máy (ABCD,
              Chọn nhiều đáp án, Đúng/Sai 2–4 ý, Điền đáp số 1–2 ô, Kéo thả ô
              trống) · Chấm <strong>All-or-Nothing</strong>.
            </p>
          )}
        </div>
      </section>

      {/* Search & Status Filter Bar */}
      <section
        aria-label="Tìm kiếm và lọc bộ đề"
        className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isTsa
                ? 'Tìm theo mã đề TSA, Đợt – Kíp...'
                : 'Tìm theo mã đề, Sở GD&ĐT...'
            }
            aria-label="Tìm kiếm bộ đề thi"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Lọc theo trạng thái hoàn thành"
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
                className={`min-h-10 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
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

      {/* Exam Set Cards Grid */}
      <section aria-label="Danh sách bộ đề luyện thi" className="mt-5">
        {filteredExams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Không tìm thấy bộ đề phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredExams.map((exam) => {
              const entry = history[exam.meta.id];
              const isCompleted = Boolean(entry && entry.attempts > 0);
              const formatChips = getExamFormatChips(exam);
              const visualCount = exam.questions.filter((q) => q.visual).length;
              const setStr = String(exam.meta.setNumber ?? 1).padStart(2, '0');

              return (
                <article
                  key={exam.meta.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                >
                  <div>
                    {/* Top badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                            isTsa
                              ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300'
                              : 'bg-blue-50 text-blue-800 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-950/70 dark:text-blue-300'
                          }`}
                        >
                          Đề số {setStr}
                        </span>
                        {exam.meta.code && (
                          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            Mã {exam.meta.code}
                          </span>
                        )}
                      </div>

                      {isCompleted ? (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Đã hoàn thành
                        </span>
                      ) : (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          Chưa làm
                        </span>
                      )}
                    </div>

                    {/* Title & session */}
                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                      {exam.meta.title}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {exam.meta.sessionLabel && (
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {exam.meta.sessionLabel}
                        </span>
                      )}
                      {exam.meta.sourcePdfName && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          <FileText
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          {exam.meta.sourcePdfName}
                        </span>
                      )}
                    </div>

                    {/* Core Specs Strip */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] font-semibold ${
                          isTsa
                            ? 'bg-teal-50/80 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                            : 'bg-blue-50/80 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        }`}
                      >
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {exam.meta.durationMinutes} phút
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {exam.questions.length} câu · {exam.meta.totalPoints}đ
                      </span>
                      {visualCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          <ImageIcon className="h-3 w-3" aria-hidden="true" />
                          {visualCount} hình/bảng
                        </span>
                      )}
                    </div>

                    {/* Auto-computed Format Breakdown Pills */}
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                      {formatChips.map((chip) => (
                        <span
                          key={chip.key}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            chip.highlight
                              ? 'bg-emerald-50 font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/25 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-50 text-slate-600 ring-1 ring-inset ring-slate-200/80 dark:bg-slate-950/60 dark:text-slate-300 dark:ring-slate-800'
                          }`}
                        >
                          {chip.highlight && (
                            <Sparkles
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {chip.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Personal History + Launch CTA */}
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    {entry && entry.attempts > 0 && (
                      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-3 py-2 text-xs dark:border-emerald-900/70 dark:bg-emerald-950/25">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            Cao nhất:{' '}
                            <span className="font-mono">
                              {entry.bestScore.toFixed(2)}/
                              {entry.maxScore.toFixed(2)}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            {entry.attempts} lượt
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                          <span>
                            Gần nhất:{' '}
                            <strong className="font-mono text-slate-800 dark:text-slate-200">
                              {entry.lastScore.toFixed(2)}đ
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatClock(entry.lastElapsedSeconds)}
                          </span>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onStartExam(exam)}
                      className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                        isTsa
                          ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                          : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          Luyện lại ({exam.meta.durationMinutes} phút)
                        </>
                      ) : (
                        <>
                          Vào phòng thi {exam.meta.durationMinutes} phút
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Expandable Full 50-Exam Kho De Catalog from Day Them */}
      <section
        aria-label="Danh mục kho đề đầy đủ từ Dạy Thêm"
        className="mt-7 rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={() => setShowFullCatalog((prev) => !prev)}
          aria-expanded={showFullCatalog}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:bg-slate-800/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isTsa
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                  : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
              }`}
            >
              <FolderOpen className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Danh mục đầy đủ Kho Đề{' '}
                <span className="font-mono">
                  {isTsa ? 'kho-de/toan-tsa-hust' : 'kho-de/toan-thpt'}
                </span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Đã số hóa tương tác{' '}
                <strong className="font-mono text-slate-700 dark:text-slate-200">
                  {activeCatalog.readySets}/{activeCatalog.totalSets} đề
                </strong>{' '}
                từ <span className="font-mono">{activeCatalog.source}</span> ·
                45 đề tiếp theo sẽ nạp dần theo lịch tự động hằng đêm
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {showFullCatalog ? 'Thu gọn' : 'Xem 50 đề'}
            {showFullCatalog ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {showFullCatalog && (
          <div className="border-t border-slate-100 p-4 dark:border-slate-800">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {activeCatalog.items.map((item) => {
                const readyExam =
                  item.status === 'ready' ? getBankExamById(item.id) : undefined;
                if (readyExam) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onStartExam(readyExam)}
                      className={`flex cursor-pointer flex-col items-start rounded-xl border p-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 ${
                        isTsa
                          ? 'border-teal-200 bg-teal-50/50 hover:border-teal-400 hover:bg-teal-50 focus-visible:ring-teal-600 dark:border-teal-900/70 dark:bg-teal-950/30 dark:hover:border-teal-700'
                          : 'border-blue-200 bg-blue-50/50 hover:border-blue-400 hover:bg-blue-50 focus-visible:ring-blue-600 dark:border-blue-900/70 dark:bg-blue-950/30 dark:hover:border-blue-700'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                          Đề {String(item.setNumber).padStart(2, '0')}
                        </span>
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          Sẵn sàng
                        </span>
                      </div>
                      <span className="mt-1 truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {item.code}
                      </span>
                    </button>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className="flex flex-col rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-2.5 text-left opacity-75 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
                        Đề {String(item.setNumber).padStart(2, '0')}
                      </span>
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        Chờ nạp
                      </span>
                    </div>
                    <span className="mt-1 truncate font-mono text-[10px] text-slate-400 dark:text-slate-500">
                      {item.sourcePdfName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Bottom Transition Switch Card back to Upload Web */}
      <aside className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Bạn có sẵn file Đề thi &amp; Đáp án riêng (PDF / DOCX / LaTeX)?
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Chuyển về Web Nạp Đề Từ File để kéo thả tài liệu cá nhân và để hệ
              thống tự động nhận diện loại đề THPT hoặc TSA.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchToUpload}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          Mở Web Nạp Đề Từ File
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </aside>
    </main>
  );
}
