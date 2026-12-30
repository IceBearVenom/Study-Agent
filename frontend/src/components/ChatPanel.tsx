import { MarkdownBlock } from "./MarkdownBlock";
import type { useSubjectDetail } from "../hooks/useSubjectDetail";

type ChatPanelProps = Pick<
    ReturnType<typeof useSubjectDetail>,
    | "messages"
    | "chatInput"
    | "setChatInput"
    | "isSending"
    | "handleSendMessage"
    | "quotedText"
    | "clearQuote"
>;

export function ChatPanel({
    messages,
    chatInput,
    setChatInput,
    isSending,
    handleSendMessage,
    quotedText,
    clearQuote,
}: ChatPanelProps) {
    return (
        <div className="flex h-96 flex-col rounded-xl border border-border bg-surface text-text">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                            m.role === "user"
                                ? "ml-auto bg-primary text-primary-foreground"
                                : "border border-border bg-bg text-text"
                        }`}
                    >
                        {m.quote && (
                            <p className="mb-1 line-clamp-2 border-l-2 border-current/50 pl-2 text-xs opacity-75">
                                {m.quote}
                            </p>
                        )}
                        {m.role === "assistant" ? (
                            <MarkdownBlock
                                content={m.text}
                                className="border-0! bg-transparent! p-0! text-sm!"
                            />
                        ) : (
                            <p className="whitespace-pre-wrap">{m.text}</p>
                        )}
                    </div>
                ))}
                {isSending && <p className="text-xs text-muted">Thinking...</p>}
            </div>

            {quotedText && (
                <div className="flex gap-2 border-t border-border bg-primary-soft/50 px-3 py-2 text-xs text-text">
                    <p className="line-clamp-2 min-w-0 flex-1 italic">"{quotedText}"</p>
                    <button
                        type="button"
                        onClick={clearQuote}
                        aria-label="Remove quote"
                        className="cursor-pointer text-muted hover:text-text"
                    >
                        ✕
                    </button>
                </div>
            )}

            <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-border p-3">
                <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask something..."
                    className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted/70 focus:border-primary focus:outline-none"
                />
                <button
                    type="submit"
                    disabled={isSending}
                    className="shrink-0 cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                    Send
                </button>
            </form>
        </div>
    );
}
