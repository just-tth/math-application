import { useCallback, useEffect, useMemo, useState } from 'react';
import { EXAMS_BY_TYPE, SAMPLE_FILES_BY_TYPE } from './data/exams';
import type {
  ExamDetectionResult,
  ExamPartNumber,
  ExamType,
  GradingResult,
  McqOptionKey,
  MultiSelectOptionKey,
  Question,
  QuestionType,
  TrueFalseStatementKey,
  UploadedFileInfo,
  UserAnswers,
} from './types/exam';
import { detectExamTypeFromFiles } from './utils/examDetector';
import {
  createEmptyAnswers,
  gradeExam,
  isQuestionAnswered,
  isQuestionComplete,
  QUESTION_TYPE_LABELS,
  QUESTION_TYPE_ORDER,
} from './utils/grading';
import { Header } from './components/Header';
import { UploadScreen } from './components/UploadScreen';
import { ExamSidebar } from './components/ExamSidebar';
import { ConfirmLeaveModal, SubmitModal } from './components/SubmitModal';
import { ResultSummary } from './components/ResultSummary';
import { McqCard } from './components/questions/McqCard';
import { MultiSelectCard } from './components/questions/MultiSelectCard';
import { TrueFalseCard } from './components/questions/TrueFalseCard';
import { ShortAnswerCard } from './components/questions/ShortAnswerCard';
import { DragDropCard } from './components/questions/DragDropCard';

type Screen = 'upload' | 'exam' | 'review';
type ActiveFilter = 'all' | `part:${ExamPartNumber}` | `type:${QuestionType}`;

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [screen, setScreen] = useState<Screen>('upload');
  const [examType, setExamType] = useState<ExamType>('thpt');

  const [examFile, setExamFile] = useState<UploadedFileInfo | null>(null);
  const [answerKeyFile, setAnswerKeyFile] = useState<UploadedFileInfo | null>(
    null,
  );
  const [examTextSnippet, setExamTextSnippet] = useState<string | undefined>(
    undefined,
  );
  const [answerKeyTextSnippet, setAnswerKeyTextSnippet] = useState<
    string | undefined
  >(undefined);
  const [detectionResult, setDetectionResult] =
    useState<ExamDetectionResult | null>(null);

  const exam = EXAMS_BY_TYPE[examType];
  const durationMinutes = exam.meta.durationMinutes;
  const isTsa = examType === 'tsa';

  const [answers, setAnswers] = useState<UserAnswers>(createEmptyAnswers);
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all');

  const [secondsLeft, setSecondsLeft] = useState<number>(durationMinutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState<boolean>(false);

  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(
    null,
  );

  // Persist theme & toggle `.dark` on <html>
  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('mathexam-theme', next);
      } catch {
        // Ignore storage restrictions in private browsing
      }
      return next;
    });
  }, []);

  // Manual exam type switching on Upload screen
  const handleSelectExamType = useCallback(
    (nextType: ExamType) => {
      setExamType(nextType);
      setDetectionResult(null);
      // Keep sample files synced when user previously used sample quick-fill
      if (examFile?.isSample || answerKeyFile?.isSample) {
        const samples = SAMPLE_FILES_BY_TYPE[nextType];
        if (examFile?.isSample) setExamFile(samples.examFile);
        if (answerKeyFile?.isSample) setAnswerKeyFile(samples.answerKeyFile);
      }
    },
    [examFile?.isSample, answerKeyFile?.isSample],
  );

  // File selection + automatic THPT/TSA detection
  const runAutoDetection = useCallback(
    (
      nextExamFile: UploadedFileInfo | null,
      nextAnswerKeyFile: UploadedFileInfo | null,
      nextExamText: string | undefined,
      nextAnswerKeyText: string | undefined,
    ) => {
      const result = detectExamTypeFromFiles(nextExamFile, nextAnswerKeyFile, {
        examText: nextExamText,
        answerKeyText: nextAnswerKeyText,
      });
      if (result.detectedType) {
        setExamType(result.detectedType);
        setDetectionResult(result);
      } else {
        setDetectionResult(null);
      }
    },
    [],
  );

  const handleSelectExamFile = useCallback(
    (file: UploadedFileInfo | null, textSnippet?: string) => {
      setExamFile(file);
      const nextSnippet = file ? textSnippet : undefined;
      setExamTextSnippet(nextSnippet);
      runAutoDetection(file, answerKeyFile, nextSnippet, answerKeyTextSnippet);
    },
    [answerKeyFile, answerKeyTextSnippet, runAutoDetection],
  );

  const handleSelectAnswerKeyFile = useCallback(
    (file: UploadedFileInfo | null, textSnippet?: string) => {
      setAnswerKeyFile(file);
      const nextSnippet = file ? textSnippet : undefined;
      setAnswerKeyTextSnippet(nextSnippet);
      runAutoDetection(examFile, file, examTextSnippet, nextSnippet);
    },
    [examFile, examTextSnippet, runAutoDetection],
  );

  const handleFillSampleFiles = useCallback(() => {
    const pair = SAMPLE_FILES_BY_TYPE[examType];
    setExamFile(pair.examFile);
    setAnswerKeyFile(pair.answerKeyFile);
    setExamTextSnippet(undefined);
    setAnswerKeyTextSnippet(undefined);
    setDetectionResult(null);
  }, [examType]);

  // Finalize & grade exam
  const finalizeExam = useCallback(
    (autoSubmitted: boolean) => {
      const totalDuration = exam.meta.durationMinutes * 60;
      const spent = autoSubmitted
        ? totalDuration
        : Math.max(0, totalDuration - secondsLeft);
      const result = gradeExam(exam, answers);
      setGradingResult(result);
      setElapsedSeconds(spent);
      setWasAutoSubmitted(autoSubmitted);
      setIsSubmitModalOpen(false);
      setIsLeaveModalOpen(false);
      setActiveFilter('all');
      setScreen('review');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [answers, exam, secondsLeft],
  );

  // Live countdown timer during exam (locked duration, no pause)
  useEffect(() => {
    if (screen !== 'exam') return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen]);

  // Auto-submit when countdown reaches 00:00
  useEffect(() => {
    if (screen === 'exam' && secondsLeft === 0) {
      finalizeExam(true);
    }
  }, [screen, secondsLeft, finalizeExam]);

  // Screen transitions
  const launchExamSession = useCallback((targetType: ExamType) => {
    const targetExam = EXAMS_BY_TYPE[targetType];
    setAnswers(createEmptyAnswers());
    setFlaggedIds(new Set());
    setActiveFilter('all');
    setGradingResult(null);
    setWasAutoSubmitted(false);
    setElapsedSeconds(0);
    setSecondsLeft(targetExam.meta.durationMinutes * 60);
    setIsSubmitModalOpen(false);
    setIsLeaveModalOpen(false);
    setScreen('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartExam = () => {
    if (!examFile || !answerKeyFile) return;
    // shortcut: File upload metadata & auto-detected examType drive the interactive exam room;
    // full PDF/DOCX question parsing replaces the built-in exam datasets in the next milestone.
    launchExamSession(examType);
  };

  const handleQuickStartDemo = () => {
    const pair = SAMPLE_FILES_BY_TYPE[examType];
    if (!examFile) setExamFile(pair.examFile);
    if (!answerKeyFile) setAnswerKeyFile(pair.answerKeyFile);
    launchExamSession(examType);
  };

  const handleRequestBackToUpload = () => {
    if (screen === 'exam') {
      setIsLeaveModalOpen(true);
    } else {
      setScreen('upload');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmLeave = () => {
    setIsLeaveModalOpen(false);
    setScreen('upload');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Answer handlers
  const handleSelectMcq = useCallback(
    (questionId: string, option: McqOptionKey) => {
      setAnswers((prev) => ({
        ...prev,
        mcq: { ...prev.mcq, [questionId]: option },
      }));
    },
    [],
  );

  const handleToggleMultiSelect = useCallback(
    (questionId: string, option: MultiSelectOptionKey) => {
      setAnswers((prev) => {
        const current = prev.multiSelect[questionId] ?? [];
        const exists = current.includes(option);
        const nextList = exists
          ? current.filter((item) => item !== option)
          : [...current, option].sort();
        return {
          ...prev,
          multiSelect: {
            ...prev.multiSelect,
            [questionId]: nextList,
          },
        };
      });
    },
    [],
  );

  const handleSelectTrueFalse = useCallback(
    (
      questionId: string,
      statementKey: TrueFalseStatementKey,
      value: boolean,
    ) => {
      setAnswers((prev) => ({
        ...prev,
        trueFalse: {
          ...prev.trueFalse,
          [questionId]: {
            ...prev.trueFalse[questionId],
            [statementKey]: value,
          },
        },
      }));
    },
    [],
  );

  const handleChangeShortAnswer = useCallback(
    (questionId: string, value: string) => {
      setAnswers((prev) => ({
        ...prev,
        shortAnswer: {
          ...prev.shortAnswer,
          [questionId]: value,
        },
      }));
    },
    [],
  );

  const handlePlaceDragChip = useCallback(
    (questionId: string, slotId: string, chipId: string) => {
      setAnswers((prev) => {
        const currentSlots = { ...(prev.dragDrop[questionId] ?? {}) };
        for (const [existingSlotId, existingChipId] of Object.entries(
          currentSlots,
        )) {
          if (existingChipId === chipId) {
            delete currentSlots[existingSlotId];
          }
        }
        currentSlots[slotId] = chipId;
        return {
          ...prev,
          dragDrop: {
            ...prev.dragDrop,
            [questionId]: currentSlots,
          },
        };
      });
    },
    [],
  );

  const handleRemoveDragChip = useCallback(
    (questionId: string, slotId: string) => {
      setAnswers((prev) => {
        const currentSlots = { ...(prev.dragDrop[questionId] ?? {}) };
        delete currentSlots[slotId];
        return {
          ...prev,
          dragDrop: {
            ...prev.dragDrop,
            [questionId]: currentSlots,
          },
        };
      });
    },
    [],
  );

  const handleResetDragQuestion = useCallback((questionId: string) => {
    setAnswers((prev) => {
      const nextDragDrop = { ...prev.dragDrop };
      delete nextDragDrop[questionId];
      return {
        ...prev,
        dragDrop: nextDragDrop,
      };
    });
  }, []);

  const handleToggleFlag = useCallback((questionId: string) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, []);

  const handleJumpToQuestion = useCallback((questionNumber: number) => {
    const scrollToTarget = () => {
      const el = document.getElementById(`question-${questionNumber}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const targetEl = document.getElementById(`question-${questionNumber}`);
    if (!targetEl) {
      setActiveFilter('all');
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(scrollToTarget);
      });
    } else {
      scrollToTarget();
    }
  }, []);

  const handleScrollToQuestions = useCallback(() => {
    const el = document.getElementById('exam-questions-start');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleScrollToResult = useCallback(() => {
    const el = document.getElementById('result-summary');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Derived exam stats for SubmitModal
  const { answeredCount, incompleteCount } = useMemo(() => {
    let answered = 0;
    let incomplete = 0;
    for (const q of exam.questions) {
      const isAns = isQuestionAnswered(q, answers);
      const isComp = isQuestionComplete(q, answers);
      if (isAns) answered += 1;
      if (isAns && !isComp) incomplete += 1;
    }
    return { answeredCount: answered, incompleteCount: incomplete };
  }, [answers, exam.questions]);

  // Dynamic filter tabs: THPT filters by 3 Parts, TSA filters by 5 Question Formats
  const filterTabs = useMemo(() => {
    const tabs: { key: ActiveFilter; label: string }[] = [
      { key: 'all', label: `Tất cả (${exam.questions.length})` },
    ];
    if (examType === 'thpt') {
      for (const part of exam.parts) {
        const count = exam.questions.filter((q) => q.part === part.part).length;
        tabs.push({
          key: `part:${part.part}`,
          label: `Phần ${part.roman}: ${part.shortTitle} (${count})`,
        });
      }
    } else {
      for (const type of QUESTION_TYPE_ORDER) {
        const count = exam.questions.filter((q) => q.type === type).length;
        if (count > 0) {
          tabs.push({
            key: `type:${type}`,
            label: `${QUESTION_TYPE_LABELS[type]} (${count})`,
          });
        }
      }
    }
    return tabs;
  }, [exam.parts, exam.questions, examType]);

  const visibleSections = useMemo(() => {
    if (activeFilter.startsWith('part:')) {
      const partNum = Number(activeFilter.slice(5)) as ExamPartNumber;
      return exam.parts
        .filter((p) => p.part === partNum)
        .map((partInfo) => ({
          partInfo,
          questions: exam.questions.filter((q) => q.part === partInfo.part),
        }));
    }

    if (activeFilter.startsWith('type:')) {
      const targetType = activeFilter.slice(5) as QuestionType;
      return exam.parts
        .map((partInfo) => ({
          partInfo,
          questions: exam.questions.filter(
            (q) => q.part === partInfo.part && q.type === targetType,
          ),
        }))
        .filter((sec) => sec.questions.length > 0);
    }

    return exam.parts.map((partInfo) => ({
      partInfo,
      questions: exam.questions.filter((q) => q.part === partInfo.part),
    }));
  }, [activeFilter, exam.parts, exam.questions]);

  const isReview = screen === 'review';

  const renderQuestionCard = (question: Question) => {
    const isFlagged = flaggedIds.has(question.id);
    const result = gradingResult?.resultsByQuestionId[question.id];

    switch (question.type) {
      case 'mcq':
        return (
          <McqCard
            key={question.id}
            question={question}
            selectedOption={answers.mcq[question.id]}
            onSelect={handleSelectMcq}
            isFlagged={isFlagged}
            onToggleFlag={handleToggleFlag}
            isReview={isReview}
            result={result}
          />
        );

      case 'multi_select':
        return (
          <MultiSelectCard
            key={question.id}
            question={question}
            selectedOptions={answers.multiSelect[question.id] ?? []}
            onToggleOption={handleToggleMultiSelect}
            isFlagged={isFlagged}
            onToggleFlag={handleToggleFlag}
            isReview={isReview}
            result={result}
          />
        );

      case 'true_false':
        return (
          <TrueFalseCard
            key={question.id}
            question={question}
            selections={answers.trueFalse[question.id] ?? {}}
            onSelect={handleSelectTrueFalse}
            scoringMode={exam.meta.scoringMode}
            isFlagged={isFlagged}
            onToggleFlag={handleToggleFlag}
            isReview={isReview}
            result={result}
          />
        );

      case 'short_answer':
        return (
          <ShortAnswerCard
            key={question.id}
            question={question}
            value={answers.shortAnswer[question.id] ?? ''}
            onChange={handleChangeShortAnswer}
            isFlagged={isFlagged}
            onToggleFlag={handleToggleFlag}
            isReview={isReview}
            result={result}
          />
        );

      case 'drag_drop':
        return (
          <DragDropCard
            key={question.id}
            question={question}
            placements={answers.dragDrop[question.id] ?? {}}
            onPlaceChip={handlePlaceDragChip}
            onRemoveChip={handleRemoveDragChip}
            onResetQuestion={handleResetDragQuestion}
            scoringMode={exam.meta.scoringMode}
            isFlagged={isFlagged}
            onToggleFlag={handleToggleFlag}
            isReview={isReview}
            result={result}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        screen={screen}
        examType={examType}
        durationMinutes={durationMinutes}
        examTitle={exam.meta.title}
        examFile={examFile}
        answerKeyFile={answerKeyFile}
        onRequestBackToUpload={handleRequestBackToUpload}
      />

      {screen === 'upload' ? (
        <UploadScreen
          exam={exam}
          examType={examType}
          examFile={examFile}
          answerKeyFile={answerKeyFile}
          detectionResult={detectionResult}
          onSelectExamType={handleSelectExamType}
          onSelectExamFile={handleSelectExamFile}
          onSelectAnswerKeyFile={handleSelectAnswerKeyFile}
          onDismissDetection={() => setDetectionResult(null)}
          onFillSampleFiles={handleFillSampleFiles}
          onStartExam={handleStartExam}
          onQuickStartDemo={handleQuickStartDemo}
        />
      ) : (
        <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:pb-14">
          {/* Exam Title Strip */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <div
                className={`flex flex-wrap items-center gap-2 text-xs font-semibold ${
                  isTsa
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-blue-700 dark:text-blue-400'
                }`}
              >
                <span>{exam.meta.organization}</span>
                {exam.meta.code && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">
                      •
                    </span>
                    <span className="font-mono">Mã đề {exam.meta.code}</span>
                  </>
                )}
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="font-mono">
                  {durationMinutes} phút (cố định)
                </span>
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {exam.meta.title}
              </h1>
            </div>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                isReview
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : isTsa
                    ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-600/20 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-950/60 dark:text-blue-300'
              }`}
            >
              {isReview ? 'Chế độ xem lại đáp án' : 'Đang làm bài'}
            </span>
          </div>

          {/* 2-column Exam Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_312px] lg:items-start">
            {/* Left Main Column */}
            <div className="min-w-0 space-y-6">
              {/* Result Summary (Screen 3) */}
              {isReview && gradingResult && (
                <ResultSummary
                  examType={examType}
                  result={gradingResult}
                  elapsedSeconds={elapsedSeconds}
                  wasAutoSubmitted={wasAutoSubmitted}
                  onViewDetails={handleScrollToQuestions}
                  onRetryExam={() => launchExamSession(examType)}
                  onNewUpload={() => {
                    setScreen('upload');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {/* Quick Part / Format Filter Bar */}
              <nav
                id="exam-questions-start"
                aria-label={
                  isTsa ? 'Lọc theo dạng câu hỏi TSA' : 'Lọc theo phần thi THPT'
                }
                className="scroll-mt-24 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                {filterTabs.map((tab) => {
                  const isActive = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveFilter(tab.key)}
                      className={`min-h-11 cursor-pointer rounded-xl px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 sm:text-sm ${
                        isActive
                          ? isTsa
                            ? 'bg-teal-700 text-white shadow-xs focus-visible:ring-teal-600 dark:bg-teal-600'
                            : 'bg-blue-700 text-white shadow-xs focus-visible:ring-blue-600 dark:bg-blue-600'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              {/* Sections & Questions */}
              <div className="space-y-8">
                {visibleSections.map(({ partInfo, questions }) => (
                  <section
                    key={partInfo.part}
                    aria-labelledby={`part-heading-${partInfo.part}`}
                    className="space-y-4"
                  >
                    {/* Section Banner */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-100/80 px-4 py-4 sm:px-5 dark:border-slate-800 dark:bg-slate-900/80">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2
                          id={`part-heading-${partInfo.part}`}
                          className="text-base font-bold text-slate-900 sm:text-lg dark:text-white"
                        >
                          {partInfo.title}
                        </h2>
                        <span
                          className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
                            isTsa
                              ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                              : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                          }`}
                        >
                          Tối đa {partInfo.maxPoints.toFixed(2)} đ
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                        {partInfo.description}
                      </p>
                      <p className="mt-2 inline-flex items-center rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-800">
                        {partInfo.scoringRule}
                      </p>
                    </div>

                    {/* Questions */}
                    <div className="space-y-4">
                      {questions.map(renderQuestionCard)}
                    </div>
                  </section>
                ))}
              </div>
            </div>

            {/* Right Sticky Sidebar (Desktop) + Mobile Bottom Bar & Drawer */}
            <ExamSidebar
              exam={exam}
              answers={answers}
              flaggedIds={flaggedIds}
              secondsLeft={secondsLeft}
              elapsedSeconds={elapsedSeconds}
              isReview={isReview}
              gradingResult={gradingResult}
              examFile={examFile}
              answerKeyFile={answerKeyFile}
              onJumpToQuestion={handleJumpToQuestion}
              onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
              onRetryExam={() => launchExamSession(examType)}
              onBackToUpload={() => {
                setScreen('upload');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onScrollToResult={handleScrollToResult}
            />
          </div>
        </main>
      )}

      {/* Modals */}
      <SubmitModal
        isOpen={isSubmitModalOpen}
        answeredCount={answeredCount}
        incompleteCount={incompleteCount}
        totalQuestions={exam.questions.length}
        flaggedCount={flaggedIds.size}
        onClose={() => setIsSubmitModalOpen(false)}
        onConfirmSubmit={() => finalizeExam(false)}
      />

      <ConfirmLeaveModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        onConfirmLeave={handleConfirmLeave}
      />
    </div>
  );
}
