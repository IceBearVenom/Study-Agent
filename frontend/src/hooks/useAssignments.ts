import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:8000";

export type AssignmentQuestion = {
  id: number;
  question_number: number;
  question_type: "multiple_choice" | "short_answer";
  prompt: string;
  options: string[] | null;
  user_answer: string | null;
  is_correct: boolean | null;
  correct_answer: string | null;
  explanation: string | null;
  answered_at: string | null;
};

export type AssignmentSummary = {
  id: number;
  name: string;
  filename: string | null;
  deadline: string | null;
  created_at: string;
  total_questions: number;
  answered_count: number;
  correct_count: number;
};

export type AssignmentDetail = AssignmentSummary & {
  questions: AssignmentQuestion[];
};

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(
      typeof data?.detail === "string" ? data.detail : "Request failed"
    );
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

const summarizeDetail = (detail: AssignmentDetail): AssignmentSummary => {
  const answered = detail.questions.filter((q) => q.is_correct !== null).length;
  const correct = detail.questions.filter((q) => q.is_correct === true).length;
  return {
    id: detail.id,
    name: detail.name,
    filename: detail.filename,
    deadline: detail.deadline,
    created_at: detail.created_at,
    total_questions: detail.questions.length,
    answered_count: answered,
    correct_count: correct,
  };
};

const draftsFromDetail = (detail: AssignmentDetail | null): Record<number, string> => {
  if (!detail) return {};
  const map: Record<number, string> = {};
  for (const q of detail.questions) {
    map[q.id] = q.user_answer ?? "";
  }
  return map;
};

export const useAssignments = (subjectId: number | null) => {
  const [assignments, setAssignments] = useState<AssignmentSummary[]>([]);
  const [activeAssignment, setActiveAssignment] = useState<AssignmentDetail | null>(null);
  const [draftAnswers, setDraftAnswers] = useState<Record<number, string>>({});
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [checkingIds, setCheckingIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (sId: number, assignmentId: number) => {
      setIsLoadingDetail(true);
      setError(null);
      try {
        const detail = await api<AssignmentDetail>(
          `/subjects/${sId}/assignments/${assignmentId}`
        );
        setActiveAssignment(detail);
        setDraftAnswers(draftsFromDetail(detail));
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoadingDetail(false);
      }
    },
    []
  );

  // Load saved assignments when selected subject changes
  useEffect(() => {
    let ignore = false;
    setAssignments([]);
    setActiveAssignment(null);
    setDraftAnswers({});
    setError(null);

    if (subjectId === null) return;

    setIsLoadingList(true);
    api<AssignmentSummary[]>(`/subjects/${subjectId}/assignments`)
      .then((list) => {
        if (ignore) return;
        setAssignments(list);
        if (list.length > 0) {
          loadDetail(subjectId, list[0].id);
        }
      })
      .catch((err: Error) => !ignore && setError(err.message))
      .finally(() => !ignore && setIsLoadingList(false));

    return () => {
      ignore = true;
    };
  }, [subjectId, loadDetail]);

  const selectAssignment = (assignmentId: number) => {
    if (subjectId === null) return;
    loadDetail(subjectId, assignmentId);
  };

  const uploadFiles = async (fileList: FileList | null, deadline?: string | null) => {
    if (subjectId === null || isUploading) return;
    const files = Array.from(fileList ?? []).filter((f) =>
      /\.(pdf|docx|pptx)$/i.test(f.name)
    );
    if (files.length === 0) return;

    setIsUploading(true);
    setError(null);
    try {
      for (const file of files) {
        const body = new FormData();
        body.append("file", file);
        if (deadline && deadline.trim()) {
          body.append("deadline", deadline.trim());
        }
        const created = await api<AssignmentDetail>(
          `/subjects/${subjectId}/assignments`,
          { method: "POST", body }
        );
        const summary = summarizeDetail(created);
        setAssignments((prev) => [summary, ...prev]);
        setActiveAssignment(created);
        setDraftAnswers(draftsFromDetail(created));
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  const setDraftAnswer = (questionId: number, value: string) => {
    setDraftAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const checkAnswer = async (questionId: number) => {
    if (subjectId === null || !activeAssignment) return;
    const answer = (draftAnswers[questionId] ?? "").trim();
    if (!answer || checkingIds.includes(questionId)) return;

    setCheckingIds((prev) => [...prev, questionId]);
    setError(null);

    try {
      const updated = await api<AssignmentQuestion>(
        `/subjects/${subjectId}/assignments/${activeAssignment.id}/questions/${questionId}/check`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answer }),
        }
      );

      setActiveAssignment((prev) => {
        if (!prev) return prev;
        const nextQuestions = prev.questions.map((q) =>
          q.id === questionId ? updated : q
        );
        const nextDetail: AssignmentDetail = {
          ...prev,
          questions: nextQuestions,
          answered_count: nextQuestions.filter((q) => q.is_correct !== null).length,
          correct_count: nextQuestions.filter((q) => q.is_correct === true).length,
        };
        const summary = summarizeDetail(nextDetail);
        setAssignments((list) =>
          list.map((item) => (item.id === summary.id ? summary : item))
        );
        return nextDetail;
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCheckingIds((prev) => prev.filter((id) => id !== questionId));
    }
  };

  const renameAssignment = async (assignmentId: number, newName: string) => {
    if (subjectId === null) return;
    const trimmed = newName.trim();
    if (!trimmed) return;
    setError(null);
    try {
      const updated = await api<AssignmentSummary>(
        `/subjects/${subjectId}/assignments/${assignmentId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed }),
        }
      );
      setAssignments((prev) =>
        prev.map((a) => (a.id === assignmentId ? updated : a))
      );
      setActiveAssignment((prev) =>
        prev && prev.id === assignmentId ? { ...prev, name: updated.name } : prev
      );
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const updateDeadline = async (assignmentId: number, deadline: string | null) => {
    if (subjectId === null) return;
    setError(null);
    try {
      const updated = await api<AssignmentSummary>(
        `/subjects/${subjectId}/assignments/${assignmentId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deadline: deadline && deadline.trim() ? deadline.trim() : null }),
        }
      );
      setAssignments((prev) =>
        prev.map((a) => (a.id === assignmentId ? updated : a))
      );
      setActiveAssignment((prev) =>
        prev && prev.id === assignmentId ? { ...prev, deadline: updated.deadline } : prev
      );
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const deleteAssignment = async (assignmentId: number) => {
    if (subjectId === null) return;
    setError(null);
    try {
      await api(`/subjects/${subjectId}/assignments/${assignmentId}`, {
        method: "DELETE",
      });
      const remaining = assignments.filter((a) => a.id !== assignmentId);
      setAssignments(remaining);
      if (activeAssignment?.id === assignmentId) {
        if (remaining.length > 0) {
          loadDetail(subjectId, remaining[0].id);
        } else {
          setActiveAssignment(null);
          setDraftAnswers({});
        }
      }
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const resetAssignment = async () => {
    if (subjectId === null || !activeAssignment || isResetting) return;
    setIsResetting(true);
    setError(null);
    try {
      const reset = await api<AssignmentDetail>(
        `/subjects/${subjectId}/assignments/${activeAssignment.id}/reset`,
        { method: "POST" }
      );
      setActiveAssignment(reset);
      setDraftAnswers(draftsFromDetail(reset));
      const summary = summarizeDetail(reset);
      setAssignments((prev) =>
        prev.map((a) => (a.id === summary.id ? summary : a))
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsResetting(false);
    }
  };

  return {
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
  };
};
