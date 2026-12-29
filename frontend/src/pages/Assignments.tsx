import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Link } from "react-router";
import {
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
  XCircle,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import { MarkdownBlock } from "../components/MarkdownBlock";
import { useSubjects } from "../hooks/useSubjects";
import {
  useAssignments,
  type AssignmentQuestion,
} from "../hooks/useAssignments";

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
    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      Unanswered
    </span>
  ) : isCorrect ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
      <CheckCircle2 className="h-3.5 w-3.5" />
      Correct
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
      <XCircle className="h-3.5 w-3.5" />
      Incorrect
    </span>
  );

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      {/* Question Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 min-w-7 items-center justify-center rounded-md bg-slate-900 px-2 text-xs font-semibold text-white">
            Q{question.question_number}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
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
        <div className="space-y-2" role="radiogroup" aria-label={`Question ${question.question_number} options`}>
          {question.options.map((opt, idx) => {
            const isSelected = draftAnswer === opt;
            const isSavedPick = answered && question.user_answer === opt;

            let optionStyle =
              "border-slate-200 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50";
            if (isSelected && !answered) {
              optionStyle = "border-slate-900 bg-slate-900/5 ring-1 ring-slate-900";
            } else if (isSavedPick && isSelected && isCorrect) {
              optionStyle = "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600";
            } else if (isSavedPick && isSelected && !isCorrect) {
              optionStyle = "border-rose-500 bg-rose-50 ring-1 ring-rose-500";
            } else if (isSelected) {
              optionStyle = "border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600";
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
                      ? "border-slate-900 bg-slate-900"
                      : "border-slate-400 bg-white"
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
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
            className="block text-xs font-medium text-slate-600"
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-600 focus:outline-none disabled:bg-slate-50"
          />
        </div>
      )}

      {/* Submit / Check Button */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-400">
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
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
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
              ? "border-emerald-200 bg-emerald-50/70"
              : "border-rose-200 bg-rose-50/70"
          }`}
        >
          <div
            className={`mb-2 flex items-center gap-2 text-sm font-semibold ${
              isCorrect ? "text-emerald-900" : "text-rose-900"
            }`}
          >
            {isCorrect ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                Great job! Your answer is correct.
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                Not quite right — review the explanation below.
              </>
            )}
          </div>

          {question.correct_answer && (
            <div className="mb-2.5 rounded-lg bg-white/80 px-3 py-2 text-sm text-slate-900">
              <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                {isCorrect ? "Verified Answer" : "Correct Answer"}
              </span>
              <MarkdownBlock
                content={question.correct_answer}
                className="border-0! bg-transparent! p-0! text-sm!"
              />
            </div>
          )}

          {question.explanation && (
            <div className="text-sm text-slate-800">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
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
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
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
    deleteAssignment,
    resetAssignment,
  } = useAssignments(selectedSubjectId);

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) ?? null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    uploadFiles(e.target.files);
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
    uploadFiles(e.dataTransfer.files);
  };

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
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {subjectsError || error}
        </p>
      )}

      {/* Subject selector bar (from DB) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Select Subject
            </h2>
            <p className="text-xs text-slate-500">
              Assignments are saved under each subject and graded using its
              uploaded study materials.
            </p>
          </div>
          {activeSubject && (
            <Link
              to={`/subjects/${activeSubject.id}`}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              View {activeSubject.name} materials &rarr;
            </Link>
          )}
        </div>

        {subjects.length === 0 ? (
          <div className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
            No subjects found in the database yet.{" "}
            <Link
              to="/subjects"
              className="font-medium text-indigo-600 underline"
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
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {subject.name}
                  <span
                    className={`ml-1.5 text-xs ${
                      active ? "text-slate-300" : "text-slate-400"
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
              <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading assignment...
              </div>
            ) : !activeAssignment ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-20 text-center">
                <ClipboardCheck className="h-8 w-8 text-slate-300" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-700">
                    {isUploading
                      ? "Parsing your assignment into interactive questions..."
                      : "No assignment selected"}
                  </p>
                  <p className="text-xs text-slate-400">
                    Upload a PDF, DOCX, or PPTX assignment on the right to
                    practice interactively and get instant AI explanations.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Active Assignment Header & Score Summary */}
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-slate-950">
                        {activeAssignment.name}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                          {activeAssignment.total_questions} questions
                        </span>
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
                          {activeAssignment.answered_count} /{" "}
                          {activeAssignment.total_questions} checked
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                          {activeAssignment.correct_count} correct
                        </span>
                      </div>
                    </div>

                    {activeAssignment.answered_count > 0 && (
                      <button
                        type="button"
                        disabled={isResetting}
                        onClick={resetAssignment}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Upload Assignment
              </h3>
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
                    ? "cursor-wait border-indigo-300 bg-indigo-50/50"
                    : isDragging
                      ? "border-slate-900 bg-slate-100"
                      : "border-slate-300 hover:border-slate-400 hover:bg-slate-50"
                }`}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                    <p className="text-xs font-medium text-indigo-900">
                      Extracting interactive questions...
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-slate-500" />
                    <p className="text-xs font-medium text-slate-700">
                      Drop PDF, DOCX, or PPTX assignment here or click to upload
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Saved Assignments List */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Saved Assignments ({assignments.length})
                </h3>
              </div>

              {isLoadingList ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Loading...
                </p>
              ) : assignments.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No assignments saved for {activeSubject?.name} yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {assignments.map((item) => {
                    const isActive = activeAssignment?.id === item.id;
                    return (
                      <li
                        key={item.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition ${
                          isActive
                            ? "border-slate-900 bg-slate-50"
                            : "border-slate-200 bg-white hover:bg-slate-50/70"
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-2.5">
                          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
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
                              className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-0.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => selectAssignment(item.id)}
                              className="min-w-0 flex-1 cursor-pointer text-left"
                            >
                              <span className="block truncate text-sm font-medium text-slate-800">
                                {item.name}
                              </span>
                              <span className="block text-[11px] text-slate-500">
                                {item.total_questions} Q &middot;{" "}
                                {item.correct_count}/{item.total_questions}{" "}
                                correct
                              </span>
                            </button>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {editingId === item.id ? (
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => commitRename(item.id)}
                              aria-label="Save assignment name"
                              className="cursor-pointer rounded p-1 text-emerald-600 hover:bg-emerald-50"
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
                              className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteAssignment(item.id)}
                            aria-label="Delete assignment"
                            className="cursor-pointer rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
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
