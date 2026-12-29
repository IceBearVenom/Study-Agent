import { useEffect } from "react";
import { Eye, EyeOff, KeyRound, Lock, Pencil, Trash2, X } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import { useSettings } from "../hooks/useSettings";

export default function Settings() {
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

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage your student profile and Gemini API configuration"
      />

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <Card title="Profile">
        {isLoading ? (
          <p className="text-sm text-slate-400">Loading profile...</p>
        ) : (
          <form onSubmit={saveProfile} className="max-w-xl space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Display Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Alex"
                  maxLength={150}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Semester
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="e.g., 4"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Major / Study Program
                <input
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g., Computer Science"
                  maxLength={150}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Student ID / NIM
                <input
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Optional"
                  maxLength={80}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              University / Institution
              <input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g., Institut Teknologi..."
                maxLength={200}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Study Focus / Bio
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g., Preparing for midterm exams in Calculus and Algorithms"
                maxLength={500}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSavingProfile ? "Saving..." : "Save Profile"}
              </button>
              {profileSaved && (
                <p role="status" className="text-sm text-teal-700">
                  Profile saved.
                </p>
              )}
            </div>
          </form>
        )}
      </Card>

      <Card title="AI Configuration">
        <div className="max-w-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span className="text-sm font-medium text-slate-700">
              AI Model
            </span>
            <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700">
              {chatModel}
            </span>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="locked-api-key"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              <KeyRound className="h-4 w-4 text-slate-500" />
              Gemini API Key
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="locked-api-key"
                  type="text"
                  readOnly
                  tabIndex={-1}
                  value={hasApiKey ? maskedApiKey : "Not configured"}
                  aria-readonly="true"
                  className="w-full cursor-not-allowed rounded-md border border-slate-300 bg-slate-100 py-2 pr-3 pl-9 font-mono text-sm text-slate-600 select-none focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={openApiModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            <p className="text-xs text-slate-500">
              {apiKeySource === "database"
                ? "Active key is saved locally in settings.db (no .env file needed). Use Edit API Key to update it safely."
                : apiKeySource === "env"
                  ? "Currently using GEMINI_API_KEY from environment (.env). Click Edit API Key to save one directly in the app."
                  : "No API key set yet. Click Add API Key to enable summaries, chat, question generation, and assignment checking."}
            </p>

            {apiKeyStatus && (
              <p role="status" className="text-sm text-teal-700">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="edit-api-key-title"
                className="flex items-center gap-2 text-base font-semibold text-slate-900"
              >
                <KeyRound className="h-4 w-4 text-indigo-600" />
                {hasApiKey ? "Update Gemini API Key" : "Add Gemini API Key"}
              </h2>
              <button
                type="button"
                onClick={closeApiModal}
                aria-label="Close modal"
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mb-4 text-xs leading-relaxed text-slate-500">
              Paste your Google Gemini API key below. It is saved locally in{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">
                settings.db
              </code>{" "}
              and takes effect immediately with{" "}
              <strong className="text-slate-700">{chatModel}</strong>.
            </p>

            <form onSubmit={saveApiKey} className="space-y-4">
              <div>
                <label
                  htmlFor="modal-api-key-input"
                  className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-md border border-slate-300 py-2 pr-10 pl-3 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDraftKey((prev) => !prev)}
                    aria-label={showDraftKey ? "Hide API key" : "Show API key"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700"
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
                  className="cursor-pointer rounded-md border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingApiKey || !draftApiKey.trim()}
                  className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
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
