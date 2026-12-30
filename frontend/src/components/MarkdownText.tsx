import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

// AI models often write \( \) and \[ \], but remark-math only reads $ and $$
const normalizeMath = (text: string) =>
    text
        .split(/(```[\s\S]*?```|`[^`\n]*`)/) // odd parts are code: leave them alone
        .map((part, i) =>
        i % 2
            ? part
            : part
                .replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `\n$$\n${math.trim()}\n$$\n`)
                .replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => `$${math.trim()}$`)
        )
        .join("");

export const MarkdownText = ({ children }: { children: string }) => (
    <div className="prose prose-sm max-w-none wrap-break-word text-text dark:prose-invert prose-pre:overflow-x-auto [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden">
        <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        >
        {normalizeMath(children)}
        </ReactMarkdown>
    </div>
);