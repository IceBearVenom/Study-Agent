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
  easy: "bg-emerald-100 text-emerald-800",
  medium: "bg-blue-100 text-blue-800",
  hard: "bg-orange-100 text-orange-800",
  hots: "bg-purple-100 text-purple-800",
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
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-slate-700" />
        <p className="text-sm font-medium">
          Analyzing subject materials and generating questions...
        </p>
      </div>
    );
  }

  if (!questionSet) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-center text-slate-400">
        <Sparkles className="h-6 w-6" />
        <p className="text-sm">
          Choose a difficulty level in the <strong>Questions</strong> tab to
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
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-950">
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
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                <span className="font-medium text-slate-500">
                  Prioritized types:
                </span>
                {questionSet.detected_question_types.map((type) => (
                  <span
                    key={type}
                    className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700"
                  >
                    {type}
                  </span>
                ))}
              </div>
            )}

            {questionSet.reference_file_name && (
              <p className="text-xs text-indigo-700">
                <span className="font-medium">Type reference:</span>{" "}
                {questionSet.reference_file_name}
              </p>
            )}

            {questionSet.source_materials.length > 0 && (
              <p className="text-xs text-slate-500">
                Sources: {questionSet.source_materials.join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasAnswers && (
              <button
                type="button"
                onClick={() => setShowAnswersInPreview(!showAnswersInPreview)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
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
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={includeAnswersInPdf}
              onChange={(e) => setIncludeAnswersInPdf(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 accent-slate-900"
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
            className="rounded-xl border border-slate-200 bg-slate-50/40 p-4"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-900 px-2 text-xs font-semibold text-white">
                  Q{q.number}
                </span>
                <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {q.question_type}
                </span>
              </div>
              {q.source_reference && (
                <span className="text-xs italic text-slate-500">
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
                    className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-sm text-slate-800"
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
              <div className="mt-3 rounded-lg border-l-3 border-emerald-600 bg-emerald-50/60 p-3">
                {q.answer && (
                  <div className="text-sm font-medium text-emerald-950">
                    <span className="mr-1 font-semibold">Answer:</span>
                    <MarkdownBlock
                      content={q.answer}
                      className="inline-block border-0! bg-transparent! p-0! text-sm! text-emerald-950!"
                    />
                  </div>
                )}
                {q.explanation && (
                  <div className="mt-1.5 text-sm text-slate-700">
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
