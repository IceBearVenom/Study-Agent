import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Link } from "react-router";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Loader2,
  Pencil,
  RotateCcw,
  Send,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import { MarkdownBlock } from "../components/MarkdownBlock";
import { useSubjects } from "../hooks/useSubjects";
import {
  useAssignments,
  type AssignmentQuestion,
} from "../hooks/useAssignments";
import { getDeadlineMeta, toDateTimeLocalValue } from "../utils/deadline";

type QuestionCardProps = {
  question: AssignmentQuestion;
  draftAnswer: string;
  isChecking: boolean;
  onChangeAnswer: (value: string) => void;
  onCheckAnswer: () => void;
};

function InteractiveQuestionCard({
  question,
  draftAnswer,
  isChecking,
  onChangeAnswer,
  onCheckAnswer,
}: QuestionCardProps) {
  const answered = question.is_correct !== null;
  const isCorrect = question.is_correct === true;
  const hasChangedSinceCheck =
    answered && draftAnswer.trim() !== (question.user_answer ?? "").trim();

  const statusBadge = !answered ? (
    <span className="rounded-full bg-bg px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-border">
      Unanswered
    </span>
  ) : isCorrect ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Correct
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-800 dark:text-rose-300">
      <XCircle className="h-3.5 w-3.5" />
      Incorrect
    </span>
  );

  return (
    <li className="rounded-xl border border-border bg-surface p-5 text-text shadow-2xs">
      {/* Question Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 min-w-7 items-center justify-center rounded-md bg-primary px-2 text-xs font-semibold text-primary-foreground">
            Q{question.question_number}
          </span>
          <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
            {question.question_type === "multiple_choice"
              ? "Multiple Choice"
              : "Brief Description"}
          </span>
        </div>
        {statusBadge}
      </div>

      {/* Prompt */}
      <MarkdownBlock
        content={question.prompt}
        className="mb-4 border-0! bg-transparent! p-0! text-[15px]!"
      />

      {/* Interactive Input: Multiple Choice OR Text Area */}
      {question.question_type === "multiple_choice" &&
      question.options &&
      question.options.length > 0 ? (
        <div
          className="space-y-2"
          role="radiogroup"
          aria-label={`Question ${question.question_number} options`}
        >
          {question.options.map((opt, idx) => {
            const isSelected = draftAnswer === opt;
            const isSavedPick = answered && question.user_answer === opt;

            let optionStyle =
              "border-border bg-bg hover:border-primary/60 hover:bg-primary-soft/40";
            if (isSelected && !answered) {
              optionStyle =
                "border-primary bg-primary-soft/70 ring-1 ring-primary";
            } else if (isSavedPick && isSelected && isCorrect) {
              optionStyle =
                "border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500";
            } else if (isSavedPick && isSelected && !isCorrect) {
              optionStyle =
                "border-rose-500 bg-rose-500/15 ring-1 ring-rose-500";
            } else if (isSelected) {
              optionStyle =
                "border-primary bg-primary-soft/70 ring-1 ring-primary";
            }

            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isChecking}
                onClick={() => onChangeAnswer(opt)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition disabled:cursor-not-allowed ${optionStyle}`}
              >
                <span
                  className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-primary bg-primary"
                      : "border-muted/60 bg-surface"
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <MarkdownBlock
                    content={opt}
                    className="border-0! bg-transparent! p-0! text-sm!"
                  />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-1.5">
          <label
            htmlFor={`answer-q-${question.id}`}
            className="block text-xs font-medium text-muted"
          >
            Your Answer
          </label>
          <textarea
            id={`answer-q-${question.id}`}
            rows={4}
            value={draftAnswer}
            disabled={isChecking}
            onChange={(e) => onChangeAnswer(e.target.value)}
            placeholder="Type your answer, calculation steps, or brief explanation here..."
            className="w-full rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-text placeholder:text-muted/70 focus:border-primary focus:outline-none disabled:opacity-60"
          />
        </div>
      )}

      {/* Submit / Check Button */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-muted">
          {hasChangedSinceCheck
            ? "Answer updated — click Re-check to evaluate"
            : answered
              ? "Checked by AI"
              : "AI checks using your subject materials"}
        </span>
        <button
          type="button"
          disabled={isChecking || !draftAnswer.trim()}
          onClick={onCheckAnswer}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isChecking ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Checking...
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              {answered ? "Re-check Answer" : "Check Answer"}
            </>
          )}
        </button>
      </div>

      {/* AI Feedback & Explanation */}
      {answered && (question.correct_answer || question.explanation) && (
        <div
          className={`mt-4 rounded-xl border p-4 ${
            isCorrect
              ? "border-emerald-500/30 bg-emerald-500/10"
              : "border-rose-500/30 bg-rose-500/10"
          }`}
        >
          <div
            className={`mb-2 flex items-center gap-2 text-sm font-semibold ${
              isCorrect
                ? "text-emerald-800 dark:text-emerald-300"
                : "text-rose-800 dark:text-rose-300"
            }`}
          >
            {isCorrect ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                Great job! Your answer is correct.
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                Not quite right — review the explanation below.
              </>
            )}
          </div>

          {question.correct_answer && (
            <div className="mb-2.5 rounded-lg border border-border bg-surface/90 px-3 py-2 text-sm text-text">
              <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                {isCorrect ? "Verified Answer" : "Correct Answer"}
              </span>
              <MarkdownBlock
                content={question.correct_answer}
                className="border-0! bg-transparent! p-0! text-sm!"
              />
            </div>
          )}

          {question.explanation && (
            <div className="text-sm text-text">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">
                Explanation
              </span>
              <MarkdownBlock
                content={question.explanation}
                className="border-0! bg-transparent! p-0! text-sm!"
              />
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export default function Assignments() {
  const { subjects, error: subjectsError } = useSubjects();
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadDeadline, setUploadDeadline] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [editingListDeadlineId, setEditingListDeadlineId] = useState<number | null>(null);
  const [draftListDeadline, setDraftListDeadline] = useState("");
  const [isEditingDeadline, setIsEditingDeadline] = useState(false);
  const [draftDeadline, setDraftDeadline] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-select the first subject when subjects finish loading
  useEffect(() => {
    if (subjects.length === 0) {
      setSelectedSubjectId(null);
      return;
    }
    if (
      selectedSubjectId === null ||
      !subjects.some((s) => s.id === selectedSubjectId)
    ) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  const {
    assignments,
    activeAssignment,
    draftAnswers,
    isLoadingList,
    isLoadingDetail,
    isUploading,
    isResetting,
    checkingIds,
    error,
    selectAssignment,
    uploadFiles,
    setDraftAnswer,
    checkAnswer,
    renameAssignment,
    updateDeadline,
    deleteAssignment,
    resetAssignment,
  } = useAssignments(selectedSubjectId);

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) ?? null;

  useEffect(() => {
    setIsEditingDeadline(false);
    setDraftDeadline(toDateTimeLocalValue(activeAssignment?.deadline));
  }, [activeAssignment?.id, activeAssignment?.deadline]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    uploadFiles(e.target.files, uploadDeadline || null);
    e.target.value = "";
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    uploadFiles(e.dataTransfer.files, uploadDeadline || null);
  };

  const handleSaveDeadline = async () => {
    if (!activeAssignment) return;
    await updateDeadline(activeAssignment.id, draftDeadline || null);
    setIsEditingDeadline(false);
  };

  const activeCompleted =
    !!activeAssignment &&
    activeAssignment.total_questions > 0 &&
    activeAssignment.answered_count >= activeAssignment.total_questions;
  const activeDeadlineMeta = getDeadlineMeta(
    activeAssignment?.deadline,
    activeCompleted
  );

  const commitRename = (assignmentId: number) => {
    const trimmed = draftTitle.trim();
    setEditingId(null);
    setDraftTitle("");
    if (trimmed) {
      renameAssignment(assignmentId, trimmed);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Assignment Helper" />

      {(subjectsError || error) && (
        <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {subjectsError || error}
        </p>
      )}

      {/* Subject selector bar (from DB) */}
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-text">
              Select Subject
            </h2>
            <p className="text-xs text-muted">
              Assignments are saved under each subject and graded using its
              uploaded study materials.
            </p>
          </div>
          {activeSubject && (
            <Link
              to={`/subjects/${activeSubject.id}`}
              className="text-xs font-medium text-primary hover:underline"
            >
              View {activeSubject.name} materials &rarr;
            </Link>
          )}
        </div>

        {subjects.length === 0 ? (
          <div className="mt-3 rounded-lg border border-border bg-bg px-4 py-3 text-sm text-muted">
            No subjects found in the database yet.{" "}
            <Link
              to="/subjects"
              className="font-medium text-primary underline"
            >
              Create a subject first
            </Link>
            .
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {subjects.map((subject) => {
              const active = subject.id === selectedSubjectId;
              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(subject.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-bg text-text hover:border-primary/60 hover:bg-primary-soft/40"
                  }`}
                >
                  {subject.name}
                  <span
                    className={`ml-1.5 text-xs ${
                      active ? "opacity-80" : "text-muted"
                    }`}
                  >
                    ({subject.credit} cr)
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main 2-column workspace */}
      {selectedSubjectId !== null && (
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Left Column: Interactive Questions */}
          <div className="min-w-0 flex-2 space-y-4">
            {isLoadingDetail ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface py-20 text-sm text-muted">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                Loading assignment...
              </div>
            ) : !activeAssignment ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-20 text-center">
                <ClipboardCheck className="h-8 w-8 text-muted/60" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-text">
                    {isUploading
                      ? "Parsing your assignment into interactive questions..."
                      : "No assignment selected"}
                  </p>
                  <p className="text-xs text-muted">
                    Upload a PDF, DOCX, or PPTX assignment on the right to
                    practice interactively and get instant AI explanations.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Active Assignment Header & Score Summary */}
                <div className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-text">
                        {activeAssignment.name}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-bg px-2.5 py-0.5 font-medium text-muted ring-1 ring-border">
                          {activeAssignment.total_questions} questions
                        </span>
                        <span className="rounded-full bg-primary-soft px-2.5 py-0.5 font-medium text-primary">
                          {activeAssignment.answered_count} /{" "}
                          {activeAssignment.total_questions} checked
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-800 dark:text-emerald-300">
                          {activeAssignment.correct_count} correct
                        </span>
                        {activeDeadlineMeta.urgency !== "none" && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                              activeDeadlineMeta.urgency === "overdue"
                                ? "bg-rose-500/15 text-rose-800 dark:text-rose-300"
                                : activeDeadlineMeta.urgency === "soon"
                                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                  : "bg-primary-soft text-primary"
                            }`}
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            {activeDeadlineMeta.shortLabel}
                          </span>
                        )}
                      </div>

                      {/* Inline deadline editor */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {isEditingDeadline ? (
                          <>
                            <input
                              type="datetime-local"
                              value={draftDeadline}
                              onChange={(e) => setDraftDeadline(e.target.value)}
                              className="rounded-md border border-border bg-bg px-2.5 py-1 text-xs text-text focus:border-primary focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={handleSaveDeadline}
                              className="cursor-pointer rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
                            >
                              Save
                            </button>
                            {activeAssignment.deadline && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateDeadline(activeAssignment.id, null);
                                  setDraftDeadline("");
                                  setIsEditingDeadline(false);
                                }}
                                className="cursor-pointer rounded-md border border-border bg-bg px-2.5 py-1 text-xs font-medium text-muted hover:text-text"
                              >
                                Clear
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setDraftDeadline(
                                  toDateTimeLocalValue(activeAssignment.deadline)
                                );
                                setIsEditingDeadline(false);
                              }}
                              aria-label="Cancel deadline edit"
                              className="cursor-pointer rounded-md p-1 text-muted hover:text-text"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsEditingDeadline(true)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text transition hover:border-primary/60 hover:bg-primary-soft/40"
                          >
                            <CalendarClock className="h-3.5 w-3.5 text-primary" />
                            {activeAssignment.deadline
                              ? `Edit Deadline (${activeDeadlineMeta.formattedDate})`
                              : "Set Deadline"}
                          </button>
                        )}
                      </div>
                    </div>

                    {activeAssignment.answered_count > 0 && (
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={resetAssignment}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text hover:border-primary/50 hover:bg-primary-soft/40 disabled:opacity-50"
                      >
                        {isResetting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                        Reset Answers
                      </button>
                    )}
                  </div>
                </div>

                {/* Interactive Questions List */}
                <ol className="space-y-4">
                  {activeAssignment.questions.map((question) => (
                    <InteractiveQuestionCard
                      key={question.id}
                      question={question}
                      draftAnswer={draftAnswers[question.id] ?? ""}
                      isChecking={checkingIds.includes(question.id)}
                      onChangeAnswer={(val) => setDraftAnswer(question.id, val)}
                      onCheckAnswer={() => checkAnswer(question.id)}
                    />
                  ))}
                </ol>
              </>
            )}
          </div>

          {/* Right Column: Upload & Saved Assignments */}
          <div className="flex min-w-0 flex-1 flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto">
            {/* Upload Dropzone */}
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <h3 className="text-sm font-semibold text-text">
                Upload Assignment
              </h3>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="upload-assignment-deadline"
                    className="flex items-center gap-1.5 text-xs font-medium text-text"
                  >
                    <CalendarClock className="h-3.5 w-3.5 text-primary" />
                    Deadline <span className="font-normal text-muted">(optional)</span>
                  </label>
                  {uploadDeadline && (
                    <button
                      type="button"
                      onClick={() => setUploadDeadline("")}
                      className="cursor-pointer text-[11px] text-muted hover:text-text"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  id="upload-assignment-deadline"
                  type="datetime-local"
                  value={uploadDeadline}
                  onChange={(e) => setUploadDeadline(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs text-text focus:border-primary focus:outline-none"
                />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.pptx"
                onChange={handleFileChange}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => !isUploading && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (
                    !isUploading &&
                    (e.key === "Enter" || e.key === " ")
                  ) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition ${
                  isUploading
                    ? "cursor-wait border-primary bg-primary-soft/60"
                    : isDragging
                      ? "border-primary bg-primary-soft/60"
                      : "border-border bg-bg hover:border-primary/60 hover:bg-primary-soft/30"
                }`}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <p className="text-xs font-medium text-text">
                      Extracting interactive questions...
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-primary" />
                    <p className="text-xs font-medium text-text">
                      Drop PDF, DOCX, or PPTX assignment here or click to upload
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Saved Assignments List */}
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-text">
                  Saved Assignments ({assignments.length})
                </h3>
              </div>

              {isLoadingList ? (
                <p className="py-4 text-center text-xs text-muted">
                  Loading...
                </p>
              ) : assignments.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted">
                  No assignments saved for {activeSubject?.name} yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {assignments.map((item) => {
                    const isActive = activeAssignment?.id === item.id;
                    const isEditingItemDeadline = editingListDeadlineId === item.id;
                    return (
                      <li
                        key={item.id}
                        className={`rounded-lg border px-3 py-2.5 transition ${
                          isActive
                            ? "border-primary bg-primary-soft/50"
                            : "border-border bg-bg hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            {editingId === item.id ? (
                              <input
                                type="text"
                                value={draftTitle}
                                autoFocus
                                onChange={(e) => setDraftTitle(e.target.value)}
                                onBlur={() => commitRename(item.id)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitRename(item.id);
                                  if (e.key === "Escape") {
                                    setEditingId(null);
                                    setDraftTitle("");
                                  }
                                }}
                                className="min-w-0 flex-1 rounded border border-border bg-surface px-2 py-0.5 text-sm text-text focus:border-primary focus:outline-none"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => selectAssignment(item.id)}
                                className="min-w-0 flex-1 cursor-pointer text-left"
                              >
                                <span className="block truncate text-sm font-medium text-text">
                                  {item.name}
                                </span>
                                <span className="block text-[11px] text-muted">
                                  {item.total_questions} Q &middot;{" "}
                                  {item.correct_count}/{item.total_questions}{" "}
                                  correct
                                </span>
                                {item.deadline && (() => {
                                  const done =
                                    item.total_questions > 0 &&
                                    item.answered_count >= item.total_questions;
                                  const meta = getDeadlineMeta(item.deadline, done);
                                  return (
                                    <span
                                      className={`mt-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                        meta.urgency === "overdue"
                                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                          : meta.urgency === "soon"
                                            ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                            : "bg-primary-soft text-primary"
                                      }`}
                                    >
                                      <CalendarClock className="h-3 w-3" />
                                      {meta.shortLabel}
                                    </span>
                                  );
                                })()}
                              </button>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingItemDeadline) {
                                  setEditingListDeadlineId(null);
                                } else {
                                  setEditingListDeadlineId(item.id);
                                  setDraftListDeadline(
                                    toDateTimeLocalValue(item.deadline)
                                  );
                                }
                              }}
                              aria-label="Set or edit deadline"
                              title="Set or edit deadline"
                              className={`cursor-pointer rounded p-1 transition ${
                                isEditingItemDeadline || item.deadline
                                  ? "text-primary hover:bg-primary-soft"
                                  : "text-muted hover:bg-primary-soft hover:text-text"
                              }`}
                            >
                              <CalendarClock className="h-4 w-4" />
                            </button>
                            {editingId === item.id ? (
                              <button
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => commitRename(item.id)}
                                aria-label="Save assignment name"
                                className="cursor-pointer rounded p-1 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(item.id);
                                  setDraftTitle(item.name);
                                }}
                                aria-label="Rename assignment"
                                className="cursor-pointer rounded p-1 text-muted hover:bg-primary-soft hover:text-text"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteAssignment(item.id)}
                              aria-label="Delete assignment"
                              className="cursor-pointer rounded p-1 text-muted hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {isEditingItemDeadline && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border pt-2.5">
                            <input
                              type="datetime-local"
                              value={draftListDeadline}
                              onChange={(e) => setDraftListDeadline(e.target.value)}
                              className="min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1 text-xs text-text focus:border-primary focus:outline-none dark:[&::-webkit-calendar-picker-indicator]:invert"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await updateDeadline(
                                  item.id,
                                  draftListDeadline || null
                                );
                                setEditingListDeadlineId(null);
                              }}
                              className="cursor-pointer rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
                            >
                              Save
                            </button>
                            {item.deadline && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateDeadline(item.id, null);
                                  setEditingListDeadlineId(null);
                                }}
                                className="cursor-pointer rounded-md border border-border bg-surface px-2 py-1 text-xs text-muted hover:text-text"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
