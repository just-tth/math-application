import { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileCheck2,
  FileKey2,
  FileText,
  GraduationCap,
  Play,
  Sparkles,
  UploadCloud,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ExamDetectionResult,
  ExamType,
  UploadedFileInfo,
} from '../types/exam';
import {
  isTextInspectableFile,
  MAX_TEXT_INSPECT_BYTES,
} from '../utils/examDetector';

interface UploadScreenProps {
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
}

const ACCEPTED_EXTENSIONS = '.pdf,.docx,.doc,.tex,.txt,.json,.md';

interface FileDropzoneProps {
  id: string;
  label: string;
  file: UploadedFileInfo | null;
  icon: 'exam' | 'key';
  accent: ExamType;
  onFileSelected: (file: UploadedFileInfo | null, textSnippet?: string) => void;
}

function FileDropzone({
  id,
  label,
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
  const displayName = file
    ? file.isSample
      ? icon === 'exam'
        ? `Đề mẫu ${isTsa ? 'TSA' : 'THPT'}`
        : `Đáp án mẫu ${isTsa ? 'TSA' : 'THPT'}`
      : file.name
    : '';

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              isTsa
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
            }`}
          >
            <IconComponent className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {label}
          </h2>
        </div>
        {file && (
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            Đã nạp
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
        <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-4 dark:border-emerald-800/70 dark:bg-emerald-950/25">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileCheck2
              className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {displayName}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={`cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                isTsa
                  ? 'text-teal-700 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/60'
                  : 'text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60'
              }`}
            >
              Đổi
            </button>
            <button
              type="button"
              onClick={() => onFileSelected(null)}
              aria-label={`Gỡ ${label}`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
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
          className={`group flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            isDragging
              ? isTsa
                ? 'border-teal-600 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/40'
                : 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/40'
              : isTsa
                ? 'border-slate-300 bg-slate-50/70 hover:border-teal-500 hover:bg-teal-50/30 focus-visible:ring-teal-600 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-teal-500 dark:hover:bg-teal-950/20'
                : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-blue-50/30 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-blue-500 dark:hover:bg-blue-950/20'
          }`}
        >
          <UploadCloud
            className={`mb-2 h-6 w-6 text-slate-500 transition-colors dark:text-slate-400 ${
              isTsa
                ? 'group-hover:text-teal-700 dark:group-hover:text-teal-400'
                : 'group-hover:text-blue-600 dark:group-hover:text-blue-400'
            }`}
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Kéo thả hoặc{' '}
            <span
              className={`font-semibold underline underline-offset-2 ${
                isTsa
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-blue-700 dark:text-blue-400'
              }`}
            >
              chọn file
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

export function UploadScreen({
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
}: UploadScreenProps) {
  const canStart = Boolean(examFile && answerKeyFile);
  const isTsa = examType === 'tsa';

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          Nạp đề từ file
        </h1>

        <button
          type="button"
          onClick={onFillSampleFiles}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
            isTsa
              ? 'border-teal-200 bg-teal-50/80 text-teal-800 hover:bg-teal-100 focus-visible:ring-teal-600 dark:border-teal-800/80 dark:bg-teal-950/50 dark:text-teal-300'
              : 'border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-100 focus-visible:ring-blue-600 dark:border-blue-800/80 dark:bg-blue-950/50 dark:text-blue-300'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Điền file mẫu
        </button>
      </div>

      {/* Exam Type Selector */}
      <section aria-label="Chọn phòng luyện" className="mt-5">
        <div
          role="radiogroup"
          aria-label="Chọn phòng luyện"
          className="grid grid-cols-2 gap-3"
        >
          <button
            type="button"
            role="radio"
            aria-checked={examType === 'thpt'}
            onClick={() => onSelectExamType('thpt')}
            className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              examType === 'thpt'
                ? 'border-blue-700 bg-blue-50/60 shadow-2xs dark:border-blue-500 dark:bg-blue-950/35'
                : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  examType === 'thpt'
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
            <span
              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                examType === 'thpt'
                  ? 'border-blue-700 bg-blue-700 dark:border-blue-500 dark:bg-blue-500'
                  : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
              }`}
            >
              {examType === 'thpt' && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={examType === 'tsa'}
            onClick={() => onSelectExamType('tsa')}
            className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              examType === 'tsa'
                ? 'border-teal-700 bg-teal-50/60 shadow-2xs dark:border-teal-500 dark:bg-teal-950/35'
                : 'border-slate-200 bg-white hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  examType === 'tsa'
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
            <span
              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                examType === 'tsa'
                  ? 'border-teal-700 bg-teal-700 dark:border-teal-500 dark:bg-teal-500'
                  : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
              }`}
            >
              {examType === 'tsa' && (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </span>
          </button>
        </div>
      </section>

      {/* Auto-detection banner */}
      {detectionResult?.detectedType && (
        <div
          role="status"
          className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
            detectionResult.detectedType === 'tsa'
              ? 'border-teal-300 bg-teal-50/80 text-teal-900 dark:border-teal-800 dark:bg-teal-950/45 dark:text-teal-200'
              : 'border-blue-300 bg-blue-50/80 text-blue-900 dark:border-blue-800 dark:bg-blue-950/45 dark:text-blue-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-semibold">
              Đã nhận diện{' '}
              {detectionResult.detectedType === 'tsa'
                ? 'Phòng luyện TSA'
                : 'Phòng luyện THPT'}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissDetection}
            aria-label="Đóng thông báo nhận diện"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 2 Dropzones */}
      <section
        aria-label="Khu vực tải lên file đề thi và file đáp án"
        className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <FileDropzone
          id="exam-file-input"
          label="File đề thi"
          file={examFile}
          icon="exam"
          accent={examType}
          onFileSelected={onSelectExamFile}
        />

        <FileDropzone
          id="answer-key-input"
          label="File đáp án"
          file={answerKeyFile}
          icon="key"
          accent={examType}
          onFileSelected={onSelectAnswerKeyFile}
        />
      </section>

      {/* Launch Actions */}
      <section
        aria-label="Bắt đầu làm bài"
        className="mt-5 flex flex-wrap items-center gap-3"
      >
        <button
          type="button"
          disabled={!canStart}
          onClick={onStartExam}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-2xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
            canStart
              ? isTsa
                ? 'cursor-pointer bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                : 'cursor-pointer bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
              : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
          }`}
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          Bắt đầu làm bài
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onQuickStartDemo}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
        >
          Thi thử nhanh
        </button>
      </section>
    </main>
  );
}
