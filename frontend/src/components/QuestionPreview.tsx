import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
} from "lucide-react";
import { MarkdownBlock } from "./MarkdownBlock";
import type { DifficultyLevel, QuestionSet } from "../hooks/useQuestionGenerator";

const DIFFICULTY_BADGE: Record<DifficultyLevel, string> = {
  easy: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  medium: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
  hard: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  hots: "bg-purple-500/15 text-purple-800 dark:text-purple-300",
};

type Props = {
  questionSet: QuestionSet | null;
  isGenerating: boolean;
  isExportingPdf: boolean;
  showAnswersInPreview: boolean;
  setShowAnswersInPreview: (value: boolean) => void;
  includeAnswersInPdf: boolean;
  setIncludeAnswersInPdf: (value: boolean) => void;
  onDownloadPdf: () => void;
};

export function QuestionPreview({
  questionSet,
  isGenerating,
  isExportingPdf,
  showAnswersInPreview,
  setShowAnswersInPreview,
  includeAnswersInPdf,
  setIncludeAnswersInPdf,
  onDownloadPdf,
}: Props) {
  const [copied, setCopied] = useState(false);

  if (isGenerating && !questionSet) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-sm font-medium">
          Analyzing subject materials and generating questions...
        </p>
      </div>
    );
  }

  if (!questionSet) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-center text-muted">
        <Sparkles className="h-6 w-6 text-primary" />
        <p className="text-sm">
          Choose a difficulty level in the <strong className="text-text">Questions</strong> tab to
          generate a preview or export as PDF.
        </p>
      </div>
    );
  }

  const hasAnswers = questionSet.questions.some(
    (q) => Boolean(q.answer || q.explanation)
  );

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(questionSet.preview_markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in some restricted contexts
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <div className="flex flex-col gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-text">
                {questionSet.title}
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                  DIFFICULTY_BADGE[questionSet.difficulty]
                }`}
              >
                {questionSet.difficulty}
              </span>
            </div>

            {questionSet.detected_question_types.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                <span className="font-medium text-muted">
                  Prioritized types:
                </span>
                {questionSet.detected_question_types.map((type) => (
                  <span
                    key={type}
                    className="rounded-md bg-primary-soft px-2 py-0.5 font-medium text-primary"
                  >
                    {type}
                  </span>
                ))}
              </div>
            )}

            {questionSet.reference_file_name && (
              <p className="text-xs text-primary">
                <span className="font-medium">Type reference:</span>{" "}
                {questionSet.reference_file_name}
              </p>
            )}

            {questionSet.source_materials.length > 0 && (
              <p className="text-xs text-muted">
                Sources: {questionSet.source_materials.join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasAnswers && (
              <button
                type="button"
                onClick={() => setShowAnswersInPreview(!showAnswersInPreview)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text hover:border-primary/50 hover:bg-primary-soft/40"
              >
                {showAnswersInPreview ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide Answers
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Show Answers
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text hover:border-primary/50 hover:bg-primary-soft/40"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy MD
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={onDownloadPdf}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Save as PDF
            </button>
          </div>
        </div>

        {hasAnswers && (
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={includeAnswersInPdf}
              onChange={(e) => setIncludeAnswersInPdf(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-border accent-primary"
            />
            Include answer key &amp; explanations in exported PDF
          </label>
        )}
      </div>

      {/* Question Cards */}
      <ol className="space-y-4">
        {questionSet.questions.map((q) => (
          <li
            key={q.number}
            className="rounded-xl border border-border bg-bg p-4"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-primary px-2 text-xs font-semibold text-primary-foreground">
                  Q{q.number}
                </span>
                <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
                  {q.question_type}
                </span>
              </div>
              {q.source_reference && (
                <span className="text-xs italic text-muted">
                  {q.source_reference}
                </span>
              )}
            </div>

            <MarkdownBlock
              content={q.prompt}
              className="border-0! bg-transparent! p-0! text-[15px]!"
            />

            {q.options && q.options.length > 0 && (
              <ul className="mt-3 space-y-1.5 pl-1">
                {q.options.map((opt, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text"
                  >
                    <MarkdownBlock
                      content={opt}
                      className="border-0! bg-transparent! p-0! text-sm!"
                    />
                  </li>
                ))}
              </ul>
            )}

            {showAnswersInPreview && (q.answer || q.explanation) && (
              <div className="mt-3 rounded-lg border-l-3 border-emerald-500 bg-emerald-500/10 p-3">
                {q.answer && (
                  <div className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                    <span className="mr-1 font-semibold">Answer:</span>
                    <MarkdownBlock
                      content={q.answer}
                      className="inline-block border-0! bg-transparent! p-0! text-sm! text-emerald-800! dark:text-emerald-300!"
                    />
                  </div>
                )}
                {q.explanation && (
                  <div className="mt-1.5 text-sm text-text">
                    <MarkdownBlock
                      content={q.explanation}
                      className="border-0! bg-transparent! p-0! text-sm!"
                    />
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
