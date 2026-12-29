import { useEffect, useState, type FormEvent } from "react";

const API_URL = "http://localhost:8000/settings";

export type SettingsDto = {
  name: string;
  semester: number | null;
  major: string;
  university: string;
  student_id: string;
  bio: string;
  has_api_key: boolean;
  masked_api_key: string;
  api_key_source: "database" | "env" | "none";
  chat_model: string;
};

async function api<T>(path = "", init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(
      typeof data?.detail === "string" ? data.detail : "Request failed"
    );
  }
  return (await res.json()) as T;
}

export const useSettings = () => {
  const [name, setName] = useState("");
  const [semester, setSemester] = useState("");
  const [major, setMajor] = useState("");
  const [university, setUniversity] = useState("");
  const [studentId, setStudentId] = useState("");
  const [bio, setBio] = useState("");

  const [hasApiKey, setHasApiKey] = useState(false);
  const [maskedApiKey, setMaskedApiKey] = useState("");
  const [apiKeySource, setApiKeySource] = useState<"database" | "env" | "none">("none");
  const [chatModel, setChatModel] = useState("gemini-3.5-flash-lite");

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // API key edit modal state
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [draftApiKey, setDraftApiKey] = useState("");
  const [showDraftKey, setShowDraftKey] = useState(false);
  const [isSavingApiKey, setIsSavingApiKey] = useState(false);
  const [apiKeyStatus, setApiKeyStatus] = useState<string | null>(null);

  const applySettings = (data: SettingsDto) => {
    setName(data.name ?? "");
    setSemester(data.semester != null ? String(data.semester) : "");
    setMajor(data.major ?? "");
    setUniversity(data.university ?? "");
    setStudentId(data.student_id ?? "");
    setBio(data.bio ?? "");
    setHasApiKey(data.has_api_key);
    setMaskedApiKey(data.masked_api_key ?? "");
    setApiKeySource(data.api_key_source);
    setChatModel(data.chat_model || "gemini-3.5-flash-lite");
  };

  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    api<SettingsDto>()
      .then((data) => {
        if (!ignore) applySettings(data);
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const markDirty = () => {
    setProfileSaved(false);
    setError(null);
  };

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (isSavingProfile) return;

    setIsSavingProfile(true);
    setProfileSaved(false);
    setError(null);

    const parsedSemester = semester.trim() ? Number(semester) : null;
    try {
      const updated = await api<SettingsDto>("/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          semester: parsedSemester,
          major: major.trim(),
          university: university.trim(),
          student_id: studentId.trim(),
          bio: bio.trim(),
        }),
      });
      applySettings(updated);
      setProfileSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const openApiModal = () => {
    setDraftApiKey("");
    setShowDraftKey(false);
    setError(null);
    setApiKeyStatus(null);
    setIsApiModalOpen(true);
  };

  const closeApiModal = () => {
    if (isSavingApiKey) return;
    setIsApiModalOpen(false);
    setDraftApiKey("");
    setShowDraftKey(false);
  };

  const saveApiKey = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftApiKey.trim();
    if (!trimmed || isSavingApiKey) return;

    setIsSavingApiKey(true);
    setError(null);
    setApiKeyStatus(null);

    try {
      const updated = await api<SettingsDto>("/api-key", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: trimmed }),
      });
      applySettings(updated);
      setIsApiModalOpen(false);
      setDraftApiKey("");
      setShowDraftKey(false);
      setApiKeyStatus("API key updated and saved to settings.db.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSavingApiKey(false);
    }
  };

  const clearApiKey = async () => {
    if (isSavingApiKey) return;
    setIsSavingApiKey(true);
    setError(null);
    setApiKeyStatus(null);

    try {
      const updated = await api<SettingsDto>("/api-key", {
        method: "DELETE",
      });
      applySettings(updated);
      setApiKeyStatus("Saved API key removed.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSavingApiKey(false);
    }
  };

  return {
    name,
    setName: (v: string) => { setName(v); markDirty(); },
    semester,
    setSemester: (v: string) => { setSemester(v); markDirty(); },
    major,
    setMajor: (v: string) => { setMajor(v); markDirty(); },
    university,
    setUniversity: (v: string) => { setUniversity(v); markDirty(); },
    studentId,
    setStudentId: (v: string) => { setStudentId(v); markDirty(); },
    bio,
    setBio: (v: string) => { setBio(v); markDirty(); },
    hasApiKey,
    maskedApiKey,
    apiKeySource,
    chatModel,
    isLoading,
    isSavingProfile,
    profileSaved,
    error,
    saveProfile,
    isApiModalOpen,
    openApiModal,
    closeApiModal,
    draftApiKey,
    setDraftApiKey,
    showDraftKey,
    setShowDraftKey,
    isSavingApiKey,
    apiKeyStatus,
    saveApiKey,
    clearApiKey,
  };
};
