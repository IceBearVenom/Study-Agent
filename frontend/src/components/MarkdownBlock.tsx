import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import "katex/dist/katex.min.css";

type MarkdownBlockProps = {
    content: string;
    className?: string;
};

export function MarkdownBlock({
    content,
    className = "",
}: MarkdownBlockProps) {
    // Turn escaped fences (\`\`\`) at the start of a line into real ones
    const source = content.replace(/^([ \t]*)(?:\\`){3}/gm, "$1```");

    return (
        <div
            className={`rounded-xl border border-border bg-bg/70 p-5 text-[15px] leading-7 text-text select-text ${className}`}
        >
            <Markdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[
                    [rehypeKatex, { throwOnError: false }],
                ]}
                components={{
                    h1: ({ children }) => (
                        <h1 className="mt-1 mb-3 border-b border-border pb-2 text-2xl font-bold tracking-tight text-text first:mt-0">
                            {children}
                        </h1>
                    ),

                    h2: ({ children }) => (
                        <h2 className="mt-6 mb-2 text-xl font-semibold tracking-tight text-text first:mt-0">
                            {children}
                        </h2>
                    ),

                    h3: ({ children }) => (
                        <h3 className="mt-5 mb-1.5 text-lg font-semibold text-text first:mt-0">
                            {children}
                        </h3>
                    ),

                    h4: ({ children }) => (
                        <h4 className="mt-4 mb-1 text-base font-semibold text-text first:mt-0">
                            {children}
                        </h4>
                    ),

                    h5: ({ children }) => (
                        <h5 className="mt-4 mb-1 text-sm font-semibold tracking-wide text-text first:mt-0">
                            {children}
                        </h5>
                    ),

                    h6: ({ children }) => (
                        <h6 className="mt-3 mb-1 text-xs font-semibold tracking-wider text-muted uppercase first:mt-0">
                            {children}
                        </h6>
                    ),

                    p: ({ children }) => (
                        <p className="mb-3 last:mb-0">{children}</p>
                    ),

                    ul: ({ children }) => (
                        <ul className="my-3 ml-6 list-disc space-y-1">
                            {children}
                        </ul>
                    ),

                    ol: ({ children }) => (
                        <ol className="my-3 ml-6 list-decimal space-y-1">
                            {children}
                        </ol>
                    ),

                    li: ({ children }) => (
                        <li className="pl-1">{children}</li>
                    ),

                    blockquote: ({ children }) => (
                        <blockquote className="my-4 border-l-4 border-primary/50 pl-4 italic text-muted">
                            {children}
                        </blockquote>
                    ),

                    table: ({ children }) => (
                        <div className="my-4 overflow-x-auto rounded-lg border border-border">
                            <table className="w-full border-collapse text-sm">
                                {children}
                            </table>
                        </div>
                    ),

                    th: ({ children }) => (
                        <th className="border-b border-border bg-primary-soft/60 px-4 py-2 text-left font-semibold text-text">
                            {children}
                        </th>
                    ),

                    td: ({ children }) => (
                        <td className="border-b border-border px-4 py-2 text-text">
                            {children}
                        </td>
                    ),

                    // Code block container (also resets inline styles for fences without a language)
                    pre: ({ children }) => (
                        <pre className="my-5 overflow-x-auto rounded-lg border border-border bg-surface p-4 text-sm leading-6 text-text [&>code]:block [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-text">
                            {children}
                        </pre>
                    ),

                    // Inline code (block code is overridden by pre above)
                    code: ({ children, className }) => (
                        <code
                            className={`rounded bg-primary-soft px-1.5 py-0.5 font-mono text-sm text-primary ${className ?? ""}`}
                        >
                            {children}
                        </code>
                    ),

                    hr: () => (
                        <hr className="my-6 border-border" />
                    ),

                    a: ({ children, href }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline underline-offset-2 hover:opacity-80"
                        >
                            {children}
                        </a>
                    ),
                }}
            >
                {source}
            </Markdown>
        </div>
    );
}
