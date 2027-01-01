import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  CheckSquare,
  Clock,
  Cpu,
  FileCheck2,
  FileKey2,
  FileText,
  GraduationCap,
  GripHorizontal,
  Info,
  Library,
  ListChecks,
  Lock,
  Play,
  Sparkles,
  TableProperties,
  TextCursorInput,
  UploadCloud,
  Wand2,
  X,
} from 'lucide-react';
import { EXAM_TYPE_SUMMARIES } from '../data/exams';
import type {
  Exam,
  ExamDetectionResult,
  ExamType,
  QuestionType,
  UploadedFileInfo,
} from '../types/exam';
import {
  isTextInspectableFile,
  MAX_TEXT_INSPECT_BYTES,
} from '../utils/examDetector';
import { QUESTION_TYPE_LABELS, QUESTION_TYPE_ORDER } from '../utils/grading';

interface UploadScreenProps {
  exam: Exam;
  examType: ExamType;
  examFile: UploadedFileInfo | null;
  answerKeyFile: UploadedFileInfo | null;
  detectionResult: ExamDetectionResult | null;
  onSelectExamType: (type: ExamType) => void;
  onSelectExamFile: (
    file: UploadedFileInfo | null,
    textSnippet?: string,
  ) => void;
  onSelectAnswerKeyFile: (
    file: UploadedFileInfo | null,
    textSnippet?: string,
  ) => void;
  onDismissDetection: () => void;
  onFillSampleFiles: () => void;
  onStartExam: () => void;
  onQuickStartDemo: () => void;
  onOpenPracticeHub?: () => void;
}

const ACCEPTED_EXTENSIONS = '.pdf,.docx,.doc,.tex,.txt,.json,.md';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const QUESTION_TYPE_ICON: Record<QuestionType, typeof ListChecks> = {
  mcq: ListChecks,
  multi_select: CheckSquare,
  true_false: TableProperties,
  short_answer: TextCursorInput,
  drag_drop: GripHorizontal,
};

interface FileDropzoneProps {
  id: string;
  label: string;
  subtitle: string;
  roleBadge: string;
  file: UploadedFileInfo | null;
  icon: 'exam' | 'key';
  accent: ExamType;
  onFileSelected: (file: UploadedFileInfo | null, textSnippet?: string) => void;
}

function FileDropzone({
  id,
  label,
  subtitle,
  roleBadge,
  file,
  icon,
  accent,
  onFileSelected,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isTsa = accent === 'tsa';

  const handleBrowserFile = async (nativeFile: File | undefined) => {
    if (!nativeFile) return;
    let textSnippet: string | undefined;
    if (isTextInspectableFile(nativeFile)) {
      try {
        textSnippet = await nativeFile
          .slice(0, MAX_TEXT_INSPECT_BYTES)
          .text();
      } catch {
        textSnippet = undefined;
      }
    }
    // shortcut: Real PDF/DOCX/LaTeX question extraction is deferred to the next milestone;
    // this demo detects THPT vs TSA from filename/text and loads the matching built-in exam dataset.
    onFileSelected(
      {
        name: nativeFile.name,
        size: nativeFile.size,
        type: nativeFile.type || 'application/octet-stream',
        isSample: false,
      },
      textSnippet,
    );
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    void handleBrowserFile(dropped);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const IconComponent = icon === 'exam' ? FileText : FileKey2;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isTsa
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
            }`}
          >
            <IconComponent className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {label}
            </h3>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {roleBadge}
            </p>
          </div>
        </div>
        {file ? (
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Đã nạp
          </span>
        ) : (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Chưa có file
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        className="sr-only"
        onChange={(e) => {
          void handleBrowserFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {file ? (
        <div className="flex flex-1 flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/25">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-emerald-400 dark:ring-emerald-800">
                <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p
                  className="break-all text-sm font-semibold text-slate-900 dark:text-slate-100"
                  title={file.name}
                >
                  {file.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{formatFileSize(file.size)}</span>
                  {file.isSample && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                        isTsa
                          ? 'bg-teal-100/80 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300'
                          : 'bg-blue-100/80 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300'
                      }`}
                    >
                      File mẫu
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onFileSelected(null)}
              aria-label={`Gỡ ${label}`}
              className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-emerald-200/70 pt-3 dark:border-emerald-800/50">
            <span className="text-xs text-emerald-700 dark:text-emerald-300">
              Sẵn sàng khởi tạo phòng thi
            </span>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={`cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                isTsa
                  ? 'text-teal-700 hover:bg-teal-50 hover:text-teal-800 focus-visible:ring-teal-600 dark:text-teal-400 dark:hover:bg-teal-950/60'
                  : 'text-blue-700 hover:bg-blue-50 hover:text-blue-800 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:bg-blue-950/60'
              }`}
            >
              Đổi file khác
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          aria-label={`Chọn hoặc kéo thả ${label}`}
          className={`group flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            isDragging
              ? isTsa
                ? 'border-teal-600 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/40'
                : 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/40'
              : isTsa
                ? 'border-slate-300 bg-slate-50/70 hover:border-teal-500 hover:bg-teal-50/30 focus-visible:ring-teal-600 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-teal-500 dark:hover:bg-teal-950/20'
                : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-blue-50/30 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-blue-500 dark:hover:bg-blue-950/20'
          }`}
        >
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-600 shadow-xs ring-1 ring-slate-200 transition-colors dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 ${
              isTsa
                ? 'group-hover:text-teal-700 dark:group-hover:text-teal-400'
                : 'group-hover:text-blue-600 dark:group-hover:text-blue-400'
            }`}
          >
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Kéo thả file vào đây hoặc{' '}
            <span
              className={`underline underline-offset-2 ${
                isTsa
                  ? 'text-teal-700 decoration-teal-700/40 dark:text-teal-400'
                  : 'text-blue-700 decoration-blue-700/40 dark:text-blue-400'
              }`}
            >
              chọn từ máy
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
          <p className="mt-3 font-mono text-[11px] text-slate-400 dark:text-slate-500">
            PDF · DOCX · DOC · TEX · TXT · JSON · MD
          </p>
        </div>
      )}
    </div>
  );
}

export function UploadScreen({
  exam,
  examType,
  examFile,
  answerKeyFile,
  detectionResult,
  onSelectExamType,
  onSelectExamFile,
  onSelectAnswerKeyFile,
  onDismissDetection,
  onFillSampleFiles,
  onStartExam,
  onQuickStartDemo,
  onOpenPracticeHub,
}: UploadScreenProps) {
  const canStart = Boolean(examFile && answerKeyFile);
  const isTsa = examType === 'tsa';
  const thptSummary = EXAM_TYPE_SUMMARIES.thpt;
  const tsaSummary = EXAM_TYPE_SUMMARIES.tsa;

  // Dynamic format cards for Step 3
  const tsaFormatCards = QUESTION_TYPE_ORDER.map((type) => {
    const qs = exam.questions.filter((q) => q.type === type);
    const pts = qs.reduce((sum, q) => sum + q.points, 0);
    return {
      type,
      label: QUESTION_TYPE_LABELS[type],
      count: qs.length,
      points: pts,
      icon: QUESTION_TYPE_ICON[type],
    };
  }).filter((item) => item.count > 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Focused Academic Hero with subtle Swiss dot-grid panel */}
      <section
        className={`academic-hero-grid relative overflow-hidden rounded-3xl border px-5 py-8 text-center shadow-2xs transition-colors sm:px-10 sm:py-10 ${
          isTsa
            ? 'border-teal-200/80 bg-gradient-to-b from-teal-50/65 via-white/90 to-white dark:border-teal-900/60 dark:from-teal-950/35 dark:via-slate-900/95 dark:to-slate-900'
            : 'border-blue-200/80 bg-gradient-to-b from-blue-50/65 via-white/90 to-white dark:border-blue-900/60 dark:from-blue-950/35 dark:via-slate-900/95 dark:to-slate-900'
        }`}
      >
        <div className="mx-auto max-w-3xl">
          <div
            className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${
              isTsa
                ? 'border-teal-200 bg-white/90 text-teal-800 shadow-2xs dark:border-teal-800/80 dark:bg-teal-950/70 dark:text-teal-300'
                : 'border-blue-200 bg-white/90 text-blue-700 shadow-2xs dark:border-blue-800/80 dark:bg-blue-950/70 dark:text-blue-300'
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Chuẩn quy chế THPT 2025 &amp; TSA ĐHBK Hà Nội · Hiển thị KaTeX
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Phòng Thi Toán Trực Tuyến Chuẩn Quy Chế
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Chọn đúng định dạng kỳ thi{' '}
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              THPT Quốc gia (90 phút)
            </span>{' '}
            hoặc{' '}
            <span className="font-semibold text-teal-700 dark:text-teal-400">
              TSA Tư duy Toán học (60 phút)
            </span>
            , hoặc kéo thả trực tiếp bộ file đề thi để hệ thống tự động nhận
            diện.
          </p>
        </div>
      </section>

      {/* Transition Gateway Banner to Practice Hub (/phong-luyen-thi) */}
      {onOpenPracticeHub && (
        <section
          aria-label="Chuyển sang Phòng Luyện Thi kho đề thật"
          className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200/90 bg-gradient-to-r from-blue-50/85 via-white to-teal-50/85 p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-700/90 dark:from-blue-950/35 dark:via-slate-900 dark:to-teal-950/35"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900">
              <Library className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold tracking-wide text-emerald-800 uppercase dark:bg-emerald-950/80 dark:text-emerald-300">
                  Kho đề Dạy Thêm · Mới
                </span>
                <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                  3 đề THPT (22 câu) + 3 đề TSA (40 câu)
                </span>
              </div>
              <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                Muốn luyện thi ngay với kho đề thật có sẵn hình vẽ &amp; lời giải?
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Truy cập Phòng Luyện Thi lấy trực tiếp từ bộ đề{' '}
                <span className="font-mono font-medium">
                  bo-de-toan-thpt-tsa
                </span>
                : đầy đủ bảng biến thiên, đồ thị, hình không gian SVG và lưu
                lịch sử điểm cá nhân.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPracticeHub}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900"
          >
            Chuyển sang Phòng Luyện Thi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* STEP 1: Exam Type Selector */}
      <section aria-labelledby="step-1-heading" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="step-1-heading"
              className="text-sm font-semibold tracking-wide text-slate-900 uppercase dark:text-slate-100"
            >
              Bước 1 · Chọn cấu trúc kỳ thi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hai kỳ thi có thời gian khóa cố định, dạng câu hỏi và quy chế chấm
              điểm riêng biệt.
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Chọn cấu trúc kỳ thi"
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {/* THPT Card */}
          <button
            type="button"
            role="radio"
            aria-checked={examType === 'thpt'}
            onClick={() => onSelectExamType('thpt')}
            className={`group flex cursor-pointer flex-col rounded-2xl border-2 p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950 ${
              examType === 'thpt'
                ? 'border-blue-700 bg-blue-50/55 shadow-sm ring-1 ring-blue-700/20 dark:border-blue-500 dark:bg-blue-950/30 dark:ring-blue-500/30'
                : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700/70'
            }`}
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    examType === 'thpt'
                      ? 'bg-blue-700 text-white dark:bg-blue-600'
                      : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
                  }`}
                >
                  <GraduationCap className="h-5.5 w-5.5" aria-hidden="true" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-blue-700 uppercase dark:text-blue-400">
                    {thptSummary.badge} · {thptSummary.organization}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {thptSummary.title}
                  </h3>
                </div>
              </div>
              <span
                className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  examType === 'thpt'
                    ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                }`}
              >
                {examType === 'thpt' && (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-blue-100/80 px-2.5 py-1 font-mono text-xs font-semibold text-blue-800 dark:bg-blue-950/80 dark:text-blue-300">
                <Lock className="h-3 w-3" aria-hidden="true" />
                {thptSummary.durationMinutes} phút cố định
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                {thptSummary.questionCount} câu · 3 Phần
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                Thang 10,00đ
              </span>
            </div>

            <ul className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {thptSummary.formatHighlights.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </button>

          {/* TSA Card */}
          <button
            type="button"
            role="radio"
            aria-checked={examType === 'tsa'}
            onClick={() => onSelectExamType('tsa')}
            className={`group flex cursor-pointer flex-col rounded-2xl border-2 p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:focus-visible:ring-teal-400 dark:focus-visible:ring-offset-slate-950 ${
              examType === 'tsa'
                ? 'border-teal-700 bg-teal-50/55 shadow-sm ring-1 ring-teal-700/20 dark:border-teal-500 dark:bg-teal-950/30 dark:ring-teal-500/30'
                : 'border-slate-200 bg-white hover:border-teal-400 hover:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700/70'
            }`}
          >
            <div className="flex w-full items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    examType === 'tsa'
                      ? 'bg-teal-700 text-white dark:bg-teal-600'
                      : 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                  }`}
                >
                  <Cpu className="h-5.5 w-5.5" aria-hidden="true" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-teal-700 uppercase dark:text-teal-400">
                    {tsaSummary.badge} · {tsaSummary.organization}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {tsaSummary.title}
                  </h3>
                </div>
              </div>
              <span
                className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  examType === 'tsa'
                    ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500'
                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                }`}
              >
                {examType === 'tsa' && (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-teal-100/80 px-2.5 py-1 font-mono text-xs font-semibold text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                <Lock className="h-3 w-3" aria-hidden="true" />
                {tsaSummary.durationMinutes} phút cố định
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                {tsaSummary.questionCount} câu chuẩn thật
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                Thang 40,00đ · 1,00đ/câu
              </span>
            </div>

            <ul className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {tsaSummary.formatHighlights.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600 dark:bg-teal-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </button>
        </div>
      </section>

      {/* STEP 2: Upload 2 Files + Auto Detection */}
      <section aria-labelledby="step-2-heading" className="mt-7">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2
              id="step-2-heading"
              className="text-sm font-semibold tracking-wide text-slate-900 uppercase dark:text-slate-100"
            >
              Bước 2 · Nạp bộ file Đề thi &amp; Đáp án
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hệ thống tự động nhận diện đề THPT hoặc TSA từ tên file và nội
              dung văn bản (.txt/.json/.tex).
            </p>
          </div>
          <button
            type="button"
            onClick={onFillSampleFiles}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
              isTsa
                ? 'border-teal-200 bg-teal-50/80 text-teal-800 hover:border-teal-300 hover:bg-teal-100 focus-visible:ring-teal-600 dark:border-teal-800/80 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-900/60'
                : 'border-blue-200 bg-blue-50/80 text-blue-700 hover:border-blue-300 hover:bg-blue-100 focus-visible:ring-blue-600 dark:border-blue-800/80 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/60'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Điền nhanh bộ file mẫu ({isTsa ? 'TSA' : 'THPT'})
          </button>
        </div>

        {/* Auto-detection banner */}
        {detectionResult?.detectedType && (
          <div
            role="status"
            className={`mt-4 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
              detectionResult.detectedType === 'tsa'
                ? 'border-teal-300 bg-teal-50/80 text-teal-900 dark:border-teal-800 dark:bg-teal-950/45 dark:text-teal-200'
                : 'border-blue-300 bg-blue-50/80 text-blue-900 dark:border-blue-800 dark:bg-blue-950/45 dark:text-blue-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Wand2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">{detectionResult.reason}</p>
                <p className="mt-0.5 text-xs opacity-80">
                  Đã tự động chọn cấu trúc{' '}
                  {detectionResult.detectedType === 'tsa'
                    ? 'TSA — Tư duy Toán học (60 phút)'
                    : 'THPT Quốc gia 2025 (90 phút)'}
                  . Bạn vẫn có thể đổi thủ công ở Bước 1 nếu muốn.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissDetection}
              aria-label="Đóng thông báo nhận diện"
              className="inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 2 Interactive Dropzones */}
        <div
          aria-label="Khu vực tải lên file đề thi và file đáp án"
          className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          <FileDropzone
            id="exam-file-input"
            label="File Đề thi"
            roleBadge="Nội dung câu hỏi & công thức Toán"
            subtitle="Tải lên bản đề thi gốc (PDF, Word, LaTeX hoặc TXT/JSON)"
            file={examFile}
            icon="exam"
            accent={examType}
            onFileSelected={onSelectExamFile}
          />

          <FileDropzone
            id="answer-key-input"
            label="File Đáp án"
            roleBadge="Bảng đáp án & lời giải chi tiết"
            subtitle="Tải lên file đáp án dùng để chấm điểm tự động"
            file={answerKeyFile}
            icon="key"
            accent={examType}
            onFileSelected={onSelectAnswerKeyFile}
          />
        </div>
      </section>

      {/* STEP 3: Locked Real-Exam Timer & Structure Preview */}
      <section
        aria-labelledby="step-3-heading"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2
              id="step-3-heading"
              className="flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-900 uppercase dark:text-slate-100"
            >
              <Lock
                className={`h-4 w-4 ${
                  isTsa
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-blue-700 dark:text-blue-400'
                }`}
                aria-hidden="true"
              />
              Bước 3 · Quy chế thời gian cố định
            </h2>

            {/* Locked timer callout (replaces old 45/60/90 selector) */}
            <div
              className={`mt-3 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${
                isTsa
                  ? 'border-teal-200 bg-teal-50/70 dark:border-teal-800/80 dark:bg-teal-950/35'
                  : 'border-blue-200 bg-blue-50/70 dark:border-blue-800/80 dark:bg-blue-950/35'
              }`}
            >
              <div className="flex items-center gap-2">
                <Clock
                  className={`h-5 w-5 ${
                    isTsa
                      ? 'text-teal-700 dark:text-teal-400'
                      : 'text-blue-700 dark:text-blue-400'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`font-mono text-lg font-bold ${
                    isTsa
                      ? 'text-teal-900 dark:text-teal-200'
                      : 'text-blue-900 dark:text-blue-200'
                  }`}
                >
                  {exam.meta.durationMinutes} phút cố định
                </span>
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Theo quy chế thật của{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-100">
                  {exam.meta.organization}
                </strong>{' '}
                — không thể chỉnh thời gian hay tạm dừng, tự động nộp bài khi về{' '}
                <span className="font-mono font-semibold">00:00</span>.
              </span>
            </div>
          </div>

          {/* Overview chips */}
          <div className="flex shrink-0 flex-col lg:items-end">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Tổng quan đề đang chọn
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {exam.questions.length} câu hỏi
              </span>
              <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {isTsa ? `${tsaFormatCards.length} dạng TSA` : '3 Phần THPT'}
              </span>
              <span
                className={`inline-flex items-center rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
                  isTsa
                    ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                }`}
              >
                Thang {exam.meta.totalPoints.toFixed(1)} điểm
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Structure Breakdown: 3 THPT Parts vs 5 TSA Question Formats */}
        {!isTsa ? (
          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
            {exam.parts.map((part) => {
              const count = exam.questions.filter(
                (q) => q.part === part.part,
              ).length;
              return (
                <div
                  key={part.part}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800/80 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
                    <span>Phần {part.roman}</span>
                    <span className="font-mono">
                      {count} câu · {part.maxPoints.toFixed(2)}đ
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {part.shortTitle}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {part.scoringRule}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className={`mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 dark:border-slate-800 ${
              tsaFormatCards.length >= 5
                ? 'sm:grid-cols-3 lg:grid-cols-5'
                : 'sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {tsaFormatCards.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.type}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-950/60"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="font-mono">{item.count} câu</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {item.points.toFixed(1)}đ · All-or-Nothing
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Primary & Secondary CTAs */}
        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartExam}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                canStart
                  ? isTsa
                    ? 'cursor-pointer bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                    : 'cursor-pointer bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                  : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Bắt đầu làm bài ({exam.meta.durationMinutes} phút)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onQuickStartDemo}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900"
            >
              Vào thi thử ngay với đề mẫu {isTsa ? 'TSA' : 'THPT'}
            </button>
          </div>

          {!canStart && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nạp đủ 2 file hoặc bấm{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Vào thi thử ngay
              </span>
              .
            </p>
          )}
        </div>
      </section>

      {/* Subtle Wireframe Info Callout */}
      <aside
        aria-label="Thông tin bản demo giao diện"
        className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-100/70 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400"
      >
        <Info
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            isTsa
              ? 'text-teal-700 dark:text-teal-400'
              : 'text-blue-600 dark:text-blue-400'
          }`}
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-slate-800 dark:text-slate-200">
            Lưu ý bản Demo tương tác:
          </strong>{' '}
          Khi bạn kéo thả file đề thi/đáp án, hệ thống tự động nhận diện kỳ thi
          (THPT 2025 hoặc TSA HUST) từ tên file và nội dung văn bản rồi mở bộ đề
          mẫu tương ứng với đầy đủ công thức KaTeX và quy chế chấm chuẩn. Trình
          bóc tách toàn văn PDF/DOCX sẽ được bổ sung ở giai đoạn tiếp theo.
        </p>
      </aside>
    </main>
  );
}
