import { useMemo, useState } from "react";
import {
  Check,
  FileQuestion,
  FileText,
  MessageSquare,
  Pencil,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import PageHeader from "../../components/PageHeader";
import { MarkdownBlock } from "../../components/MarkdownBlock";
import { QuestionGeneratorPanel } from "../../components/QuestionGeneratorPanel";
import { QuestionPreview } from "../../components/QuestionPreview";
import { useQuestionGenerator } from "../../hooks/useQuestionGenerator";
import { useSubjectDetail } from "../../hooks/useSubjectDetail";

const SubjectDetail = ({ id }: { id: number }) => {
  const {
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
  } = useSubjectDetail(id);

  const savedMaterialIds = useMemo(
    () => sources.filter((s) => /^\d+$/.test(s.id)).map((s) => Number(s.id)),
    [sources]
  );
  const qgen = useQuestionGenerator(id, savedMaterialIds);
  const [leftView, setLeftView] = useState<"summary" | "questions">("summary");

  const handleSelectSource = (fileId: string) => {
    selectSource(fileId);
    setLeftView("summary");
  };

  const handleGenerateQuestions = async () => {
    setLeftView("questions");
    await qgen.generateQuestions();
  };

  // Keeps the Markdown DOM untouched when the tooltip appears, so the highlight stays.
  const renderedSummary = useMemo(
    () => <MarkdownBlock content={summary} />,
    [summary]
  );

  return (
    <div>
      <PageHeader title={subjectTitle} showBack />

      {error && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Main Canvas: Material Summary OR Question Preview */}
        <div
          ref={summaryContainerRef}
          onMouseUp={leftView === "summary" ? handleSummaryMouseUp : undefined}
          className="relative min-w-0 flex-2 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            {qgen.questionSet || qgen.isGenerating ? (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                <button
                  type="button"
                  onClick={() => setLeftView("summary")}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
                    leftView === "summary"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Material Summary
                </button>
                <button
                  type="button"
                  onClick={() => setLeftView("questions")}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
                    leftView === "questions"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Question Preview
                </button>
              </div>
            ) : (
              <h3 className="min-w-0 truncate text-lg font-semibold text-slate-900">
                {activeSource ? `Summary: ${activeSource.name}` : "Summary"}
              </h3>
            )}

            {leftView === "summary" && summary && (
              <span className="shrink-0 text-xs text-slate-400">
                Highlight text to ask AI
              </span>
            )}
          </div>

          {leftView === "summary" ? (
            <>
              {popover && (
                <button
                  type="button"
                  // Act on press, before anything can clear the selection
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleAskAboutSelection();
                  }}
                  onMouseUp={(e) => e.stopPropagation()}
                  onClick={handleAskAboutSelection} // keyboard
                  style={{ top: popover.top, left: popover.left }}
                  className="absolute z-10 inline-flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-md hover:bg-slate-800"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask AI
                </button>
              )}

              {summary ? (
                renderedSummary
              ) : (
                <p className="py-16 text-center text-sm text-slate-400">
                  {activeSource ? "No summary yet" : "No source"}
                </p>
              )}
            </>
          ) : (
            <QuestionPreview
              questionSet={qgen.questionSet}
              isGenerating={qgen.isGenerating}
              isExportingPdf={qgen.isExportingPdf}
              showAnswersInPreview={qgen.showAnswersInPreview}
              setShowAnswersInPreview={qgen.setShowAnswersInPreview}
              includeAnswersInPdf={qgen.includeAnswersInPdf}
              setIncludeAnswersInPdf={qgen.setIncludeAnswersInPdf}
              onDownloadPdf={qgen.downloadPdf}
            />
          )}
        </div>

        {/* Right Panel: Sources, AI Chat & Question Generator */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto">
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("sources")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition sm:text-sm ${
                activeTab === "sources"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              Sources ({sources.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("chat")}
              className={`relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition sm:text-sm ${
                activeTab === "chat"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MessageSquare className="h-4 w-4 shrink-0" />
              AI Chat
              {quotedText && (
                <span className="h-2 w-2 rounded-full bg-red-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("questions")}
              className={`relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition sm:text-sm ${
                activeTab === "questions"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileQuestion className="h-4 w-4 shrink-0" />
              Questions
              {qgen.questionSet && (
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
              )}
            </button>
          </div>

          {activeTab === "sources" ? (
            <div className="flex flex-col gap-3">
              {sources.length === 0 && (
                <p className="text-center text-sm text-slate-400">No source</p>
              )}
              <ul className="space-y-2">
                {sources.map((file) => (
                  <li
                    key={file.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 ${
                      activeSource?.id === file.id
                        ? "border-slate-900"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-red-500" />
                      {editingId === file.id ? (
                        <input
                          type="text"
                          value={draftName}
                          autoFocus
                          onChange={(e) => setDraftName(e.target.value)}
                          onBlur={() => commitRename(file.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRename(file.id);
                            if (e.key === "Escape") cancelRename();
                          }}
                          className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-0.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectSource(file.id)}
                          aria-pressed={activeSource?.id === file.id}
                          className="min-w-0 flex-1 cursor-pointer truncate text-left text-sm text-slate-800"
                        >
                          {file.name}
                        </button>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {editingId === file.id ? (
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => commitRename(file.id)}
                          aria-label="Save file name"
                          className="cursor-pointer rounded p-1 text-emerald-600 hover:bg-emerald-50"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startRename(file)}
                          aria-label="Rename file"
                          className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeSource(file.id)}
                        aria-label="Remove file"
                        className="cursor-pointer rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.pptx"
                multiple
                onChange={handleInputChange}
                className="hidden"
              />

              <div
                role="button"
                tabIndex={0}
                onClick={openFilePicker}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openFilePicker();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition ${
                  isDragging
                    ? "border-slate-900 bg-slate-100"
                    : "border-slate-300 hover:border-slate-400 hover:bg-slate-50"
                }`}
              >
                <Upload className="h-5 w-5 text-slate-500" />
                <p className="text-sm font-medium text-slate-700">
                  Drop PDF, DOCX, or PPTX here or click to upload
                </p>
              </div>
            </div>
          ) : activeTab === "chat" ? (
            <div className="flex h-[36rem] shrink-0 flex-col rounded-xl border border-slate-200 bg-white">
              <div className="flex-1 space-y-3 overflow-y-auto p-3">
                {messages.length === 0 && (
                  <p className="text-xs text-slate-400">
                    Ask anything about your materials, or highlight a section on
                    the left and click <strong>Ask AI</strong>.
                  </p>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`max-w-[88%] rounded-lg px-3 py-2 text-sm wrap-break-word ${
                      msg.role === "user"
                        ? "ml-auto bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-900"
                    }`}
                  >
                    {msg.quote && (
                      <blockquote className="mb-1.5 border-l-2 border-red-400 pl-2 text-xs italic opacity-85">
                        {msg.quote}
                      </blockquote>
                    )}
                    {msg.role === "assistant" ? (
                      <MarkdownBlock
                        content={msg.text}
                        className="border-0! bg-transparent! p-0! text-sm!"
                      />
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                ))}

                {isSending && (
                  <p className="text-xs text-slate-400">Thinking...</p>
                )}
              </div>

              {quotedText && (
                <div className="mx-3 mb-2 flex items-start justify-between gap-2 rounded-lg border-l-2 border-red-400 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                  <span className="line-clamp-2 italic">"{quotedText}"</span>
                  <button
                    type="button"
                    onClick={clearQuote}
                    aria-label="Clear selected quote"
                    className="shrink-0 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <form
                onSubmit={handleSendMessage}
                className="flex gap-2 border-t border-slate-200 p-2.5"
              >
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    quotedText
                      ? "Ask about highlighted text..."
                      : "Ask about your materials..."
                  }
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSending || !chatInput.trim()}
                  aria-label="Send message"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-white disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          ) : (
            <QuestionGeneratorPanel
              sources={sources}
              difficulty={qgen.difficulty}
              setDifficulty={qgen.setDifficulty}
              count={qgen.count}
              setCount={qgen.setCount}
              selectedMaterialIds={qgen.selectedMaterialIds}
              toggleMaterialId={qgen.toggleMaterialId}
              selectAllMaterials={qgen.selectAllMaterials}
              includeAnswers={qgen.includeAnswers}
              setIncludeAnswers={qgen.setIncludeAnswers}
              topic={qgen.topic}
              setTopic={qgen.setTopic}
              referenceFile={qgen.referenceFile}
              setReferenceFile={qgen.setReferenceFile}
              clearReferenceFile={qgen.clearReferenceFile}
              questionSet={qgen.questionSet}
              isGenerating={qgen.isGenerating}
              isExportingPdf={qgen.isExportingPdf}
              questionError={qgen.questionError}
              onGenerate={handleGenerateQuestions}
              onDownloadPdf={qgen.downloadPdf}
              onOpenPreview={() => setLeftView("questions")}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SubjectDetail;