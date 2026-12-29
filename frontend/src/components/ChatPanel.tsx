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
        <div className="flex h-96 flex-col rounded-xl border border-slate-200 bg-white">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                            m.role === "user"
                                ? "ml-auto bg-slate-900 text-white"
                                : "bg-slate-100 text-slate-900"
                        }`}
                    >
                        {m.quote && (
                            <p className="mb-1 line-clamp-2 border-l-2 pl-2 text-xs opacity-70">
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
                {isSending && <p className="text-xs text-slate-400">Thinking...</p>}
            </div>

            {quotedText && (
                <div className="flex gap-2 border-t border-slate-200 px-3 pt-2 text-xs text-slate-500">
                    <p className="line-clamp-2 min-w-0 flex-1">"{quotedText}"</p>
                    <button type="button" onClick={clearQuote} aria-label="Remove quote">
                        ✕
                    </button>
                </div>
            )}

            <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-200 p-3">
                <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask something..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                    type="submit"
                    disabled={isSending}
                    className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                    Send
                </button>
            </form>
        </div>
    );
}