import { useEffect } from "react";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Moon,
  Pencil,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import { useSettings } from "../hooks/useSettings";
import { useTheme } from "../hooks/useTheme";
import { cn } from "../utils/cn";
import { THEMES, type ThemeId } from "../utils/themes";

export default function Settings() {
  const { theme, mode, setTheme, setMode } = useTheme();
  const {
    name,
    setName,
    semester,
    setSemester,
    major,
    setMajor,
    university,
    setUniversity,
    studentId,
    setStudentId,
    bio,
    setBio,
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
  } = useSettings();

  useEffect(() => {
    if (!isApiModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeApiModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isApiModalOpen, closeApiModal]);

  const inputClass =
    "mt-1 w-full rounded-md border border-border bg-bg px-3 py-2 text-sm font-normal text-text placeholder:text-muted/70 focus:border-primary focus:outline-none";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage your theme, student profile, and Gemini API configuration"
      />

      {error && (
        <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <Card title="Appearance">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-text">Color Mode</span>
            <div className="inline-flex rounded-lg border border-border bg-bg p-1">
              <button
                type="button"
                onClick={() => setMode("light")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition",
                  mode === "light"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted hover:text-text"
                )}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setMode("dark")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition",
                  mode === "dark"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted hover:text-text"
                )}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(THEMES) as ThemeId[]).map((id) => {
              const def = THEMES[id];
              const palette = def[mode];
              const active = theme === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-left transition",
                    active
                      ? "border-primary bg-primary-soft/60 ring-1 ring-primary"
                      : "border-border bg-bg/60 hover:border-primary/50"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">
                      {def.name}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      {[palette.bg, palette.surface, palette.accent, palette.accentSoft].map(
                        (hex, idx) => (
                          <span
                            key={idx}
                            className="h-4 w-4 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        )
                      )}
                    </div>
                  </div>
                  {active && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <Card title="Profile">
        {isLoading ? (
          <p className="text-sm text-muted">Loading profile...</p>
        ) : (
          <form onSubmit={saveProfile} className="max-w-xl space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-text">
                Display Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Alex"
                  maxLength={150}
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium text-text">
                Semester
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="e.g., 4"
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium text-text">
                Major / Study Program
                <input
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g., Computer Science"
                  maxLength={150}
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium text-text">
                Student ID / NIM
                <input
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Optional"
                  maxLength={80}
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-text">
              University / Institution
              <input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g., Institut Teknologi..."
                maxLength={200}
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-text">
              Study Focus / Bio
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g., Preparing for midterm exams in Calculus and Algorithms"
                maxLength={500}
                className={inputClass}
              />
            </label>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="cursor-pointer rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {isSavingProfile ? "Saving..." : "Save Profile"}
              </button>
              {profileSaved && (
                <p role="status" className="text-sm text-primary">
                  Profile saved.
                </p>
              )}
            </div>
          </form>
        )}
      </Card>

      <Card title="AI Configuration">
        <div className="max-w-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-bg px-3.5 py-2.5">
            <span className="text-sm font-medium text-text">AI Model</span>
            <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-semibold text-primary">
              {chatModel}
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="locked-api-key"
              className="flex items-center gap-1.5 text-sm font-medium text-text"
            >
              <KeyRound className="h-4 w-4 text-muted" />
              Gemini API Key
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="locked-api-key"
                  type="text"
                  readOnly
                  tabIndex={-1}
                  value={hasApiKey ? maskedApiKey : "Not configured"}
                  aria-readonly="true"
                  className="w-full cursor-not-allowed rounded-md border border-border bg-bg py-2 pr-3 pl-9 font-mono text-sm text-muted select-none focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={openApiModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                <Pencil className="h-4 w-4" />
                {hasApiKey ? "Edit API Key" : "Add API Key"}
              </button>

              {apiKeySource === "database" && (
                <button
                  type="button"
                  disabled={isSavingApiKey}
                  onClick={clearApiKey}
                  aria-label="Remove saved API key"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-muted hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            <p className="text-xs text-muted">
              {apiKeySource === "database"
                ? "Active key is saved locally in settings.db (no .env file needed). Use Edit API Key to update it safely."
                : apiKeySource === "env"
                  ? "Currently using GEMINI_API_KEY from environment (.env). Click Edit API Key to save one directly in the app."
                  : "No API key set yet. Click Add API Key to enable summaries, chat, question generation, and assignment checking."}
            </p>

            {apiKeyStatus && (
              <p role="status" className="text-sm text-primary">
                {apiKeyStatus}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Popup Modal for Editing API Key */}
      {isApiModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-api-key-title"
          onClick={closeApiModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-border bg-surface p-5 text-text shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="edit-api-key-title"
                className="flex items-center gap-2 text-base font-semibold text-text"
              >
                <KeyRound className="h-4 w-4 text-primary" />
                {hasApiKey ? "Update Gemini API Key" : "Add Gemini API Key"}
              </h2>
              <button
                type="button"
                onClick={closeApiModal}
                aria-label="Close modal"
                className="cursor-pointer rounded-md p-1 text-muted hover:bg-primary-soft hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mb-4 text-xs leading-relaxed text-muted">
              Paste your Google Gemini API key below. It is saved locally in{" "}
              <code className="rounded bg-bg px-1 py-0.5 font-mono text-[11px] text-text">
                settings.db
              </code>{" "}
              and takes effect immediately with{" "}
              <strong className="text-text">{chatModel}</strong>.
            </p>

            <form onSubmit={saveApiKey} className="space-y-4">
              <div>
                <label
                  htmlFor="modal-api-key-input"
                  className="mb-1 block text-xs font-medium text-text"
                >
                  New API Key
                </label>
                <div className="relative">
                  <input
                    id="modal-api-key-input"
                    type={showDraftKey ? "text" : "password"}
                    value={draftApiKey}
                    onChange={(e) => setDraftApiKey(e.target.value)}
                    placeholder="AIza..."
                    autoFocus
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-md border border-border bg-bg py-2 pr-10 pl-3 font-mono text-sm text-text focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDraftKey((prev) => !prev)}
                    aria-label={showDraftKey ? "Hide API key" : "Show API key"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-muted hover:text-text"
                  >
                    {showDraftKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeApiModal}
                  disabled={isSavingApiKey}
                  className="cursor-pointer rounded-md border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text hover:bg-bg disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingApiKey || !draftApiKey.trim()}
                  className="cursor-pointer rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {isSavingApiKey ? "Saving..." : "Save API Key"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
