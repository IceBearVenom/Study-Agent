import { useEffect, useState } from "react";

const API_URL = "http://localhost:8000";

export type DifficultyLevel = "easy" | "medium" | "hard" | "hots";

export type GeneratedQuestion = {
  number: number;
  question_type: string;
  prompt: string;
  options: string[] | null;
  answer: string | null;
  explanation: string | null;
  source_reference: string | null;
};

export type QuestionSet = {
  title: string;
  subject_name: string;
  difficulty: DifficultyLevel;
  detected_question_types: string[];
  source_materials: string[];
  reference_file_name: string | null;
  include_answers: boolean;
  questions: GeneratedQuestion[];
  preview_markdown: string;
};

const parseFilename = (disposition: string | null, fallback: string) => {
  if (!disposition) return fallback;
  const match = disposition.match(/filename="([^"]+)"/i);
  return match?.[1] || fallback;
};

export const useQuestionGenerator = (
  subjectId: number,
  validMaterialIds: number[] = []
) => {
  const base = `/subjects/${subjectId}/questions`;

  const [difficulty, setDifficulty] = useState<DifficultyLevel>("medium");
  const [count, setCount] = useState<number>(5);
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<number[]>([]);
  const [includeAnswers, setIncludeAnswers] = useState<boolean>(true);
  const [topic, setTopic] = useState<string>("");
  const [referenceFile, setReferenceFile] = useState<File | null>(null);

  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [showAnswersInPreview, setShowAnswersInPreview] = useState<boolean>(true);
  const [includeAnswersInPdf, setIncludeAnswersInPdf] = useState<boolean>(true);
  const [questionError, setQuestionError] = useState<string | null>(null);

  useEffect(() => {
    setQuestionSet(null);
    setSelectedMaterialIds([]);
    setQuestionError(null);
    setTopic("");
    setReferenceFile(null);
  }, [subjectId]);

  const clearReferenceFile = () => setReferenceFile(null);

  const activeSelectedIds = selectedMaterialIds.filter((id) =>
    validMaterialIds.includes(id)
  );

  const toggleMaterialId = (materialId: number) => {
    setSelectedMaterialIds((prev) =>
      prev.includes(materialId)
        ? prev.filter((id) => id !== materialId)
        : [...prev, materialId]
    );
  };

  const selectAllMaterials = () => setSelectedMaterialIds([]);

  const generateQuestions = async (): Promise<boolean> => {
    if (isGenerating) return false;
    setIsGenerating(true);
    setQuestionError(null);

    try {
      const clampedCount = Math.min(20, Math.max(1, Number(count) || 5));
      const body = new FormData();
      body.append("difficulty", difficulty);
      body.append("count", String(clampedCount));
      body.append("include_answers", String(includeAnswers));
      if (activeSelectedIds.length > 0) {
        body.append("material_ids", JSON.stringify(activeSelectedIds));
      }
      if (topic.trim()) {
        body.append("topic", topic.trim());
      }
      if (referenceFile) {
        body.append("reference_file", referenceFile);
      }

      const res = await fetch(`${API_URL}${base}/generate`, {
        method: "POST",
        body,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Failed to generate questions"
        );
      }

      const data = (await res.json()) as QuestionSet;
      setQuestionSet(data);
      setShowAnswersInPreview(data.include_answers);
      setIncludeAnswersInPdf(data.include_answers);
      return true;
    } catch (err) {
      setQuestionError((err as Error).message);
      return false;
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPdf = async () => {
    if (!questionSet || isExportingPdf) return;
    setIsExportingPdf(true);
    setQuestionError(null);

    try {
      const hasAnswers = questionSet.questions.some(
        (q) => Boolean(q.answer || q.explanation)
      );
      const res = await fetch(`${API_URL}${base}/export-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: questionSet.title,
          subject_name: questionSet.subject_name,
          difficulty: questionSet.difficulty,
          detected_question_types: questionSet.detected_question_types,
          source_materials: questionSet.source_materials,
          reference_file_name: questionSet.reference_file_name,
          questions: questionSet.questions,
          include_answers: hasAnswers && includeAnswersInPdf,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Failed to export PDF"
        );
      }

      const blob = await res.blob();
      const fallbackName = `${questionSet.subject_name}_${questionSet.difficulty}_questions.pdf`;
      const filename = parseFilename(
        res.headers.get("Content-Disposition"),
        fallbackName
      );

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setQuestionError((err as Error).message);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const clearQuestions = () => {
    setQuestionSet(null);
    setQuestionError(null);
  };

  return {
    difficulty,
    setDifficulty,
    count,
    setCount,
    selectedMaterialIds: activeSelectedIds,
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
    showAnswersInPreview,
    setShowAnswersInPreview,
    includeAnswersInPdf,
    setIncludeAnswersInPdf,
    questionError,
    generateQuestions,
    downloadPdf,
    clearQuestions,
  };
};
