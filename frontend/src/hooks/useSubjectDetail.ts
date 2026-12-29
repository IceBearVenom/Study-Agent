import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";

const API_URL = "http://localhost:8000";

export type SourceFile = {
  id: string;
  name: string;
  type: "pdf" | "docx" | "pptx";
  summary: string; // placeholder or error text until uploaded
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  quote?: string;
};

type SelectionPopover = {
  text: string;
  top: number;
  left: number;
};

type MaterialDto = { id: number; name: string; summary: string };
type MessageDto = { id: number; role: "user" | "assistant"; content: string };

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(typeof data?.detail === "string" ? data.detail : "Request failed");
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

const fileType = (name: string) =>
  name.split(".").pop()!.toLowerCase() as SourceFile["type"];

const toSource = (m: MaterialDto): SourceFile => ({
  id: String(m.id),
  name: m.name,
  type: fileType(m.name),
  summary: m.summary,
});

const toMessage = (m: MessageDto): ChatMessage => {
  // the backend stores a quoted question as: About this text: "..."\nquestion
  const match = m.content.match(/^About this text: "([\s\S]*?)"\n([\s\S]*)$/);
  return {
    id: String(m.id),
    role: m.role,
    text: match && m.role === "user" ? match[2] : m.content,
    quote: match && m.role === "user" ? match[1] : undefined,
  };
};

// ids from the server are numbers, temporary ones are UUIDs
const isSaved = (sourceId: string) => /^\d+$/.test(sourceId);

export const useSubjectDetail = (id: number) => {
  const base = `/subjects/${id}`;

  const [subjectTitle, setSubjectTitle] = useState("Subject");

  // Sources state
  const [sources, setSources] = useState<SourceFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadingRef = useRef(new Set<string>());

  // Summary & highlight-to-ask state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeSource =
    sources.find((s) => s.id === selectedId) ?? sources[0] ?? null;
  const summary = activeSource?.summary ?? "";
  const summaryContainerRef = useRef<HTMLDivElement>(null);
  const [popover, setPopover] = useState<SelectionPopover | null>(null);
  const [quotedText, setQuotedText] = useState<string | null>(null);

  // Right column tab & chat state
  const [activeTab, setActiveTab] = useState<"sources" | "chat" | "questions">("sources");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  // --- Load the subject name from the database ---
  useEffect(() => {
    let ignore = false;
    setSubjectTitle("Subject");

    api<{ name: string }>(`${base}`)
      .then((subject) => !ignore && setSubjectTitle(subject.name))
      .catch((err: Error) => !ignore && setError(err.message));

    return () => {
      ignore = true;
    };
  }, [base]);

  // --- Load saved materials and chat ---
  useEffect(() => {
    let ignore = false;
    setSources([]);
    setMessages([]);
    setSelectedId(null);
    setError(null);

    Promise.all([
      api<MaterialDto[]>(`${base}/materials`),
      api<MessageDto[]>(`${base}/chat`),
    ])
      .then(([materials, history]) => {
        if (ignore) return;
        setSources(materials.map(toSource));
        setMessages(history.map(toMessage));
      })
      .catch((err: Error) => !ignore && setError(err.message));

    return () => {
      ignore = true;
    };
  }, [base]);

  // --- Sources handlers ---
  const selectSource = (fileId: string) => {
    setSelectedId(fileId);
    setPopover(null);
    setQuotedText(null);
  };

  const addPdfFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []).filter((f) =>
      /\.(pdf|docx|pptx)$/i.test(f.name)
    );

    for (const file of files) {
      const tempId = crypto.randomUUID();
      uploadingRef.current.add(tempId);
      setSources((prev) => [
        ...prev,
        { id: tempId, name: file.name, type: fileType(file.name), summary: "Summarizing..." },
      ]);
      selectSource(tempId);

      try {
        const body = new FormData();
        body.append("file", file);
        const saved = toSource(
          await api<MaterialDto>(`${base}/materials`, { method: "POST", body })
        );
        setSources((prev) => prev.map((s) => (s.id === tempId ? saved : s)));
        setSelectedId((current) => (current === tempId ? saved.id : current));
      } catch (err) {
        const message = `Could not upload: ${(err as Error).message}`;
        setSources((prev) =>
          prev.map((s) => (s.id === tempId ? { ...s, summary: message } : s))
        );
      } finally {
        uploadingRef.current.delete(tempId);
      }
    }
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    addPdfFiles(e.target.files);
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
    addPdfFiles(e.dataTransfer.files);
  };

  const startRename = (file: SourceFile) => {
    if (!isSaved(file.id)) return;
    setEditingId(file.id);
    setDraftName(file.name);
  };

  const cancelRename = () => {
    setEditingId(null);
    setDraftName("");
  };

  const commitRename = async (fileId: string) => {
    const trimmed = draftName.trim();
    const source = sources.find((s) => s.id === fileId);
    cancelRename();
    if (!trimmed || !source) return;

    const ext = `.${source.type}`;
    const name = trimmed.toLowerCase().endsWith(ext) ? trimmed : `${trimmed}${ext}`;
    try {
      await api(`${base}/materials/${fileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setSources((prev) => prev.map((s) => (s.id === fileId ? { ...s, name } : s)));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const removeSource = async (fileId: string) => {
    if (uploadingRef.current.has(fileId)) return; // wait for the upload to finish
    try {
      if (isSaved(fileId)) {
        await api(`${base}/materials/${fileId}`, { method: "DELETE" });
      }
    } catch (err) {
      setError((err as Error).message);
      return;
    }
    setSources((prev) => prev.filter((item) => item.id !== fileId));
    if (activeSource?.id === fileId) {
      setPopover(null);
      setQuotedText(null);
    }
    if (editingId === fileId) setEditingId(null);
  };

  // --- Highlight-to-ask handlers ---
  const handleSummaryMouseUp = () => {
    const selection = window.getSelection();
    const container = summaryContainerRef.current;

    if (!selection || selection.isCollapsed || !container) {
      setPopover(null);
      return;
    }

    const selectedText = selection.toString().trim();
    const range = selection.getRangeAt(0);
    if (!selectedText || !container.contains(range.commonAncestorContainer)) {
      setPopover(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    setPopover({
      text: selectedText,
      top: Math.max(8, rect.top - containerRect.top - 40),
      left: Math.min(
        Math.max(12, rect.left - containerRect.left + rect.width / 2),
        containerRect.width - 60
      ),
    });
  };

  const handleAskAboutSelection = () => {
    if (!popover) return;
    setQuotedText(popover.text);
    setActiveTab("chat");
    setPopover(null);
    window.getSelection()?.removeAllRanges();
  };

  const clearQuote = () => setQuotedText(null);

  // --- Chat handler ---
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const prompt = chatInput.trim();
    if (!prompt || isSending) return;

    const quote = quotedText?.slice(0, 4000);

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", text: prompt, quote },
    ]);
    setChatInput("");
    setQuotedText(null);
    setIsSending(true);

    let reply: ChatMessage;
    try {
      reply = toMessage(
        await api<MessageDto>(`${base}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: prompt, quote }),
        })
      );
    } catch (err) {
      reply = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: `Error: ${(err as Error).message}`,
      };
    }
    setMessages((prev) => [...prev, reply]);
    setIsSending(false);
  };

  return {
    subjectTitle,
    error,
    sources,
    isDragging,
    editingId,
    draftName,
    setDraftName,
    fileInputRef,
    openFilePicker,
    handleInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    startRename,
    cancelRename,
    commitRename,
    removeSource,
    activeSource,
    selectSource,
    summary,
    summaryContainerRef,
    popover,
    quotedText,
    clearQuote,
    handleSummaryMouseUp,
    handleAskAboutSelection,
    activeTab,
    setActiveTab,
    messages,
    chatInput,
    setChatInput,
    isSending,
    handleSendMessage,
  };
};