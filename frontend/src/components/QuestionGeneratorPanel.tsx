import { useRef, type ChangeEvent } from "react";
import { Download, Eye, FileText, Loader2, Sparkles, Upload, X } from "lucide-react";
import type { SourceFile } from "../hooks/useSubjectDetail";
import type { DifficultyLevel, QuestionSet } from "../hooks/useQuestionGenerator";

const DIFFICULTIES: {
  value: DifficultyLevel;
  label: string;
  hint: string;
  activeClass: string;
}[] = [
  {
    value: "easy",
    label: "Easy",
    hint: "Definitions, recall & single-step practice",
    activeClass:
      "border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  },
  {
    value: "medium",
    label: "Medium",
    hint: "Standard multi-step concept application",
    activeClass:
      "border-sky-500/50 bg-sky-500/15 text-sky-800 dark:text-sky-300",
  },
  {
    value: "hard",
    label: "Hard",
    hint: "Analytical problems, edge cases & proofs",
    activeClass:
      "border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  {
    value: "hots",
    label: "HOTS",
    hint: "Higher-order evaluation, synthesis & transfer",
    activeClass:
      "border-purple-500/50 bg-purple-500/15 text-purple-800 dark:text-purple-300",
  },
];

type Props = {
  sources: SourceFile[];
  difficulty: DifficultyLevel;
  setDifficulty: (level: DifficultyLevel) => void;
  count: number;
  setCount: (count: number) => void;
  selectedMaterialIds: number[];
  toggleMaterialId: (id: number) => void;
  selectAllMaterials: () => void;
  includeAnswers: boolean;
  setIncludeAnswers: (value: boolean) => void;
  topic: string;
  setTopic: (value: string) => void;
  referenceFile: File | null;
  setReferenceFile: (file: File | null) => void;
  clearReferenceFile: () => void;
  questionSet: QuestionSet | null;
  isGenerating: boolean;
  isExportingPdf: boolean;
  questionError: string | null;
  onGenerate: () => void;
  onDownloadPdf: () => void;
  onOpenPreview: () => void;
};

export function QuestionGeneratorPanel({
  sources,
  difficulty,
  setDifficulty,
  count,
  setCount,
  selectedMaterialIds,
  toggleMaterialId,
  selectAllMaterials,
  includeAnswers,
  setIncludeAnswers,
  topic,
  setTopic,
  referenceFile,
  setReferenceFile,
  clearReferenceFile,
  questionSet,
  isGenerating,
  isExportingPdf,
  questionError,
  onGenerate,
  onDownloadPdf,
  onOpenPreview,
}: Props) {
  const refInputRef = useRef<HTMLInputElement>(null);
  const savedSources = sources.filter((s) => /^\d+$/.test(s.id));
  const activeDiff = DIFFICULTIES.find((d) => d.value === difficulty)!;

  const handleReferenceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file && /\.(pdf|docx|pptx)$/i.test(file.name)) {
      setReferenceFile(file);
    }
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 text-text">
      <div>
        <h4 className="text-sm font-semibold text-text">
          Question Generator
        </h4>
        <p className="mt-0.5 text-xs text-muted">
          Prioritizes question styles found in your uploaded PDF, DOCX, or PPTX
          materials.
        </p>
      </div>

      {/* Difficulty picker */}
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-text">
          Difficulty Level
        </label>
        <div className="grid grid-cols-2 gap-2">
          {DIFFICULTIES.map((item) => {
            const active = difficulty === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setDifficulty(item.value)}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? item.activeClass
                    : "border-border bg-bg text-text hover:border-primary/50 hover:bg-primary-soft/40"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted">{activeDiff.hint}</p>
      </div>

      {/* Count picker */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="question-count"
            className="text-xs font-medium text-text"
          >
            Number of Questions
          </label>
          <div className="flex gap-1">
            {[3, 5, 10].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCount(preset)}
                className={`cursor-pointer rounded px-2 py-0.5 text-xs font-medium transition ${
                  count === preset
                    ? "bg-primary text-primary-foreground"
                    : "bg-bg text-muted hover:bg-primary-soft hover:text-text"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
        <input
          id="question-count"
          type="number"
          min={1}
          max={20}
          value={count}
          onChange={(e) =>
            setCount(Math.min(20, Math.max(1, Number(e.target.value) || 1)))
          }
          className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-sm text-text focus:border-primary focus:outline-none"
        />
      </div>

      {/* Source scope */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-text">
            Source Materials
          </span>
          {selectedMaterialIds.length > 0 && (
            <button
              type="button"
              onClick={selectAllMaterials}
              className="cursor-pointer text-xs text-primary underline hover:opacity-80"
            >
              Use all
            </button>
          )}
        </div>

        {savedSources.length === 0 ? (
          <p className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-muted">
            Upload at least one PDF, DOCX, or PPTX in the Sources tab first.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={selectAllMaterials}
              className={`cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition ${
                selectedMaterialIds.length === 0
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-bg text-muted hover:border-primary/50 hover:text-text"
              }`}
            >
              All ({savedSources.length})
            </button>
            {savedSources.map((src) => {
              const numericId = Number(src.id);
              const selected = selectedMaterialIds.includes(numericId);
              return (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => toggleMaterialId(numericId)}
                  title={src.name}
                  className={`max-w-full cursor-pointer truncate rounded-md border px-2 py-1 text-xs transition ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-bg text-text hover:border-primary/50 hover:bg-primary-soft/40"
                  }`}
                >
                  {src.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Optional question-type reference file */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-text">
          Question-Type Reference{" "}
          <span className="font-normal text-muted">(optional)</span>
        </span>
        <input
          ref={refInputRef}
          type="file"
          accept=".pdf,.docx,.pptx"
          onChange={handleReferenceChange}
          className="hidden"
        />
        {referenceFile ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary-soft px-2.5 py-2 text-xs text-text">
            <div className="flex min-w-0 items-center gap-2">
              <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate font-medium" title={referenceFile.name}>
                {referenceFile.name}
              </span>
            </div>
            <button
              type="button"
              onClick={clearReferenceFile}
              aria-label="Remove reference file"
              className="shrink-0 cursor-pointer rounded p-0.5 text-primary hover:bg-primary/15"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => refInputRef.current?.click()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-bg px-3 py-2 text-xs font-medium text-muted transition hover:border-primary/60 hover:bg-primary-soft/30 hover:text-text"
          >
            <Upload className="h-3.5 w-3.5 text-primary" />
            Upload sample exercise (PDF, DOCX, PPTX)
          </button>
        )}
        <p className="text-[11px] text-muted">
          Optional lecturer exercises or past quiz to match its question format.
        </p>
      </div>

      {/* Optional topic focus */}
      <div className="space-y-1">
        <label
          htmlFor="question-topic"
          className="block text-xs font-medium text-text"
        >
          Topic Focus <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="question-topic"
          type="text"
          maxLength={300}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Relative extrema, theorem proofs..."
          className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 text-sm text-text placeholder:text-muted/70 focus:border-primary focus:outline-none"
        />
      </div>

      {/* Answer key toggle */}
      <label className="flex cursor-pointer items-center gap-2 text-xs text-text">
        <input
          type="checkbox"
          checked={includeAnswers}
          onChange={(e) => setIncludeAnswers(e.target.checked)}
          className="h-4 w-4 rounded border-border accent-primary"
        />
        Include answer key &amp; explanations
      </label>

      {questionError && (
        <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
          {questionError}
        </p>
      )}

      {/* Generate action */}
      <button
        type="button"
        disabled={isGenerating || savedSources.length === 0}
        onClick={onGenerate}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            {questionSet ? "Regenerate Questions" : "Generate Questions"}
          </>
        )}
      </button>

      {/* Quick actions once generated */}
      {questionSet && (
        <div className="space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium text-muted">
            Ready: {questionSet.questions.length} {questionSet.difficulty.toUpperCase()} questions
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenPreview}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-2 text-xs font-medium text-text hover:border-primary/50 hover:bg-primary-soft/40"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={onDownloadPdf}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Save PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
