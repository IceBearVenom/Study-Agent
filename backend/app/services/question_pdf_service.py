"""Render generated question sets into a clean, print-ready A4 PDF using PyMuPDF."""
import html
import io
import re

import pymupdf

from app.schemas.question import DifficultyLevel, QuestionPdfRequest

DIFFICULTY_COLORS: dict[DifficultyLevel, tuple[str, str]] = {
    "easy": ("#065f46", "#d1fae5"),
    "medium": ("#1e40af", "#dbeafe"),
    "hard": ("#9a3412", "#ffedd5"),
    "hots": ("#6b21a8", "#f3e8ff"),
}

LATEX_SYMBOLS: list[tuple[str, str]] = [
    (r"\\mathbb\{R\}", "ℝ"),
    (r"\\mathbb\{N\}", "ℕ"),
    (r"\\mathbb\{Z\}", "ℤ"),
    (r"\\mathbb\{Q\}", "ℚ"),
    (r"\\mathbb\{C\}", "ℂ"),
    (r"\\leq|\\le\b", "≤"),
    (r"\\geq|\\ge\b", "≥"),
    (r"\\neq|\\ne\b", "≠"),
    (r"\\approx", "≈"),
    (r"\\equiv", "≡"),
    (r"\\pm", "±"),
    (r"\\mp", "∓"),
    (r"\\times", "×"),
    (r"\\cdot", "·"),
    (r"\\div", "÷"),
    (r"\\infty", "∞"),
    (r"\\in\b", "∈"),
    (r"\\notin\b", "∉"),
    (r"\\subseteq", "⊆"),
    (r"\\subset", "⊂"),
    (r"\\cup", "∪"),
    (r"\\cap", "∩"),
    (r"\\emptyset", "∅"),
    (r"\\forall", "∀"),
    (r"\\exists", "∃"),
    (r"\\Rightarrow|\\implies", "⇒"),
    (r"\\Leftrightarrow|\\iff", "⇔"),
    (r"\\rightarrow|\\to\b", "→"),
    (r"\\leftarrow", "←"),
    (r"\\int", "∫"),
    (r"\\sum", "∑"),
    (r"\\prod", "∏"),
    (r"\\partial", "∂"),
    (r"\\nabla", "∇"),
    (r"\\alpha\b", "α"),
    (r"\\beta\b", "β"),
    (r"\\gamma\b", "γ"),
    (r"\\delta\b", "δ"),
    (r"\\Delta\b", "Δ"),
    (r"\\epsilon|\\varepsilon", "ε"),
    (r"\\theta\b", "θ"),
    (r"\\lambda\b", "λ"),
    (r"\\mu\b", "μ"),
    (r"\\pi\b", "π"),
    (r"\\sigma\b", "σ"),
    (r"\\Sigma\b", "Σ"),
    (r"\\phi|\\varphi", "φ"),
    (r"\\omega\b", "ω"),
    (r"\\Omega\b", "Ω"),
    (r"\\lim\b", "lim"),
    (r"\\sin\b", "sin"),
    (r"\\cos\b", "cos"),
    (r"\\tan\b", "tan"),
    (r"\\ln\b", "ln"),
    (r"\\log\b", "log"),
    (r"\\exp\b", "exp"),
    (r"\\left|\\right", ""),
    (r"\\,|\\;|\\:|\\!", " "),
    (r"\\quad|\\qquad", "  "),
    (r"\\text\{([^{}]*)\}", r"\1"),
    (r"\\mathrm\{([^{}]*)\}", r"\1"),
    (r"\\mathbf\{([^{}]*)\}", r"<b>\1</b>"),
]


def _latex_to_html(expr: str) -> str:
    """Convert common LaTeX math expressions into clean HTML/Unicode for PDF output."""
    text = html.escape(expr.strip())

    # Convert simple nested-free \frac{a}{b} and \sqrt{x}
    for _ in range(3):
        text = re.sub(r"\\frac\{([^{}]+)\}\{([^{}]+)\}", r"(\1)/(\2)", text)
        text = re.sub(r"\\sqrt\{([^{}]+)\}", r"√(\1)", text)

    for pattern, replacement in LATEX_SYMBOLS:
        text = re.sub(pattern, replacement, text)

    # Superscripts and subscripts
    text = re.sub(r"\^\{([^{}]+)\}", r"<sup>\1</sup>", text)
    text = re.sub(r"\^([A-Za-z0-9′'\-\+])", r"<sup>\1</sup>", text)
    text = re.sub(r"_\{([^{}]+)\}", r"<sub>\1</sub>", text)
    text = re.sub(r"_([A-Za-z0-9])", r"<sub>\1</sub>", text)

    # Clean remaining braces used only for grouping
    text = text.replace("{", "").replace("}", "")
    return text


def _inline_md_to_html(text: str) -> str:
    """Convert inline Markdown + inline LaTeX ($...$ or \\(...\\)) to safe HTML."""
    tokens: list[str] = []

    def stash(html_fragment: str) -> str:
        key = f"\x00TOK{len(tokens)}\x00"
        tokens.append(html_fragment)
        return key

    # Inline code first so math/markdown inside code isn't touched
    text = re.sub(
        r"`([^`\n]+)`",
        lambda m: stash(f"<code>{html.escape(m.group(1))}</code>"),
        text,
    )
    # Display math inside a line ($$...$$) or \[...\]
    text = re.sub(
        r"\$\$(.+?)\$\$|\\\[(.+?)\\\]",
        lambda m: stash(f'<span class="math-block">{_latex_to_html(m.group(1) or m.group(2))}</span>'),
        text,
        flags=re.DOTALL,
    )
    # Inline math ($...$) or \(...\)
    text = re.sub(
        r"(?<!\$)\$(?!\$)([^$\n]+?)(?<!\$)\$(?!\$)|\\\((.+?)\\\)",
        lambda m: stash(f'<span class="math">{_latex_to_html(m.group(1) or m.group(2))}</span>'),
        text,
    )

    escaped = html.escape(text)
    escaped = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"__(.+?)__", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"(?<!\*)\*([^*\n]+?)\*(?!\*)", r"<em>\1</em>", escaped)

    for idx, frag in enumerate(tokens):
        escaped = escaped.replace(f"\x00TOK{idx}\x00", frag)
    return escaped


def _markdown_to_html(md_text: str) -> str:
    """Convert block-level Markdown (paragraphs, lists, code fences, display math) to HTML."""
    if not md_text:
        return ""

    # Extract fenced code blocks first
    code_blocks: list[str] = []

    def stash_code(match: re.Match) -> str:
        idx = len(code_blocks)
        code_blocks.append(f"<pre><code>{html.escape(match.group(1).strip())}</code></pre>")
        return f"\n@@CODEBLOCK_{idx}@@\n"

    normalized = re.sub(r"```[^\n]*\n(.*?)```", stash_code, md_text, flags=re.DOTALL)

    # Extract multi-line $$...$$ display math blocks
    math_blocks: list[str] = []

    def stash_math(match: re.Match) -> str:
        idx = len(math_blocks)
        math_blocks.append(f'<div class="math-display">{_latex_to_html(match.group(1))}</div>')
        return f"\n@@MATHBLOCK_{idx}@@\n"

    normalized = re.sub(r"\$\$(.*?)\$\$", stash_math, normalized, flags=re.DOTALL)

    out: list[str] = []
    list_mode: str | None = None
    para_lines: list[str] = []

    def flush_para():
        if para_lines:
            out.append("<p>" + "<br/>".join(_inline_md_to_html(l) for l in para_lines) + "</p>")
            para_lines.clear()

    def close_list():
        nonlocal list_mode
        if list_mode:
            out.append(f"</{list_mode}>")
            list_mode = None

    for raw_line in normalized.splitlines():
        line = raw_line.strip()
        if not line:
            flush_para()
            close_list()
            continue

        code_m = re.fullmatch(r"@@CODEBLOCK_(\d+)@@", line)
        if code_m:
            flush_para()
            close_list()
            out.append(code_blocks[int(code_m.group(1))])
            continue

        math_m = re.fullmatch(r"@@MATHBLOCK_(\d+)@@", line)
        if math_m:
            flush_para()
            close_list()
            out.append(math_blocks[int(math_m.group(1))])
            continue

        ul_m = re.match(r"^[-*•]\s+(.*)$", line)
        ol_m = re.match(r"^\d+[\.\)]\s+(.*)$", line)
        if ul_m:
            flush_para()
            if list_mode != "ul":
                close_list()
                list_mode = "ul"
                out.append("<ul>")
            out.append(f"<li>{_inline_md_to_html(ul_m.group(1))}</li>")
            continue
        if ol_m:
            flush_para()
            if list_mode != "ol":
                close_list()
                list_mode = "ol"
                out.append("<ol>")
            out.append(f"<li>{_inline_md_to_html(ol_m.group(1))}</li>")
            continue

        close_list()
        para_lines.append(line)

    flush_para()
    close_list()
    return "\n".join(out)


def _build_html(payload: QuestionPdfRequest, subject_name: str) -> str:
    fg, bg = DIFFICULTY_COLORS[payload.difficulty]
    diff_label = payload.difficulty.upper()

    meta_parts = [f"<strong>Subject:</strong> {html.escape(subject_name)}"]
    if payload.detected_question_types:
        types_text = ", ".join(html.escape(t) for t in payload.detected_question_types)
        meta_parts.append(f"<strong>Question Types:</strong> {types_text}")
    if payload.reference_file_name:
        meta_parts.append(
            f"<strong>Type Reference:</strong> {html.escape(payload.reference_file_name)}"
        )
    if payload.source_materials:
        sources_text = ", ".join(html.escape(s) for s in payload.source_materials)
        meta_parts.append(f"<strong>Materials:</strong> {sources_text}")
    meta_parts.append(f"<strong>Total Questions:</strong> {len(payload.questions)}")

    question_cards: list[str] = []
    for q in payload.questions:
        opts_html = ""
        if q.options:
            items = "".join(f"<li>{_inline_md_to_html(opt)}</li>" for opt in q.options)
            opts_html = f'<ul class="options">{items}</ul>'

        ref_html = (
            f'<span class="ref">Source: {html.escape(q.source_reference)}</span>'
            if q.source_reference
            else ""
        )

        question_cards.append(
            f"""
            <div class="q-card">
                <div class="q-header">
                    <span class="q-num">Question {q.number}</span>
                    <span class="q-type">{html.escape(q.question_type)}</span>
                    {ref_html}
                </div>
                <div class="q-body">{_markdown_to_html(q.prompt)}</div>
                {opts_html}
            </div>
            """
        )

    answers_section = ""
    if payload.include_answers and any(q.answer or q.explanation for q in payload.questions):
        answer_cards: list[str] = []
        for q in payload.questions:
            if not (q.answer or q.explanation):
                continue
            ans_html = (
                f'<div class="ans-line"><strong>Answer:</strong> {_inline_md_to_html(q.answer)}</div>'
                if q.answer
                else ""
            )
            exp_html = (
                f'<div class="exp-body">{_markdown_to_html(q.explanation)}</div>'
                if q.explanation
                else ""
            )
            answer_cards.append(
                f"""
                <div class="ans-card">
                    <div class="ans-num">Question {q.number} ({html.escape(q.question_type)})</div>
                    {ans_html}
                    {exp_html}
                </div>
                """
            )
        if answer_cards:
            answers_section = f"""
            <div class="page-break"></div>
            <h2 class="section-title">Answer Key &amp; Explanations</h2>
            {''.join(answer_cards)}
            """

    css = f"""
    body {{
        font-family: sans-serif;
        font-size: 10.5pt;
        line-height: 1.5;
        color: #1e293b;
    }}
    .doc-header {{
        border-bottom: 1.5pt solid #0f172a;
        padding-bottom: 10pt;
        margin-bottom: 14pt;
    }}
    .title-row {{
        margin-bottom: 6pt;
    }}
    h1 {{
        font-size: 17pt;
        color: #0f172a;
        margin: 0 0 6pt 0;
    }}
    .badge {{
        display: inline-block;
        padding: 2pt 8pt;
        font-size: 8.5pt;
        font-weight: bold;
        color: {fg};
        background-color: {bg};
        border-radius: 4pt;
    }}
    .meta {{
        font-size: 9pt;
        color: #475569;
        margin-top: 6pt;
        line-height: 1.45;
    }}
    .q-card {{
        margin-bottom: 14pt;
        padding: 10pt 12pt;
        border: 0.75pt solid #cbd5e1;
        border-radius: 5pt;
        background-color: #ffffff;
    }}
    .q-header {{
        margin-bottom: 6pt;
        font-size: 9pt;
    }}
    .q-num {{
        font-weight: bold;
        font-size: 10.5pt;
        color: #0f172a;
        margin-right: 8pt;
    }}
    .q-type {{
        padding: 1.5pt 6pt;
        background-color: #f1f5f9;
        color: #334155;
        border-radius: 3pt;
        font-size: 8.5pt;
        font-weight: bold;
    }}
    .ref {{
        margin-left: 8pt;
        color: #64748b;
        font-size: 8pt;
        font-style: italic;
    }}
    .q-body p {{
        margin: 0 0 5pt 0;
    }}
    .options {{
        list-style-type: none;
        padding-left: 10pt;
        margin: 6pt 0 2pt 0;
    }}
    .options li {{
        margin-bottom: 3pt;
    }}
    .math {{
        font-family: serif;
        font-style: italic;
    }}
    .math-display, .math-block {{
        display: block;
        font-family: serif;
        font-style: italic;
        text-align: center;
        margin: 6pt 0;
        padding: 4pt 8pt;
        background-color: #f8fafc;
    }}
    code {{
        font-family: monospace;
        font-size: 9.5pt;
        background-color: #f1f5f9;
        padding: 1pt 3pt;
    }}
    pre {{
        font-family: monospace;
        font-size: 8.5pt;
        background-color: #f8fafc;
        border: 0.5pt solid #cbd5e1;
        padding: 6pt 8pt;
        margin: 6pt 0;
        white-space: pre-wrap;
    }}
    .page-break {{
        page-break-before: always;
    }}
    .section-title {{
        font-size: 14pt;
        color: #0f172a;
        border-bottom: 1pt solid #cbd5e1;
        padding-bottom: 4pt;
        margin: 0 0 12pt 0;
    }}
    .ans-card {{
        margin-bottom: 10pt;
        padding: 8pt 10pt;
        border-left: 2.5pt solid #0f172a;
        background-color: #f8fafc;
    }}
    .ans-num {{
        font-weight: bold;
        font-size: 9.5pt;
        color: #0f172a;
        margin-bottom: 4pt;
    }}
    .ans-line {{
        margin-bottom: 4pt;
    }}
    .exp-body p {{
        margin: 0 0 4pt 0;
        font-size: 9.5pt;
        color: #334155;
    }}
    """

    return f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><style>{css}</style></head>
<body>
    <div class="doc-header">
        <div class="title-row">
            <h1>{html.escape(payload.title)}</h1>
            <span class="badge">DIFFICULTY: {diff_label}</span>
        </div>
        <div class="meta">{'<br/>'.join(meta_parts)}</div>
    </div>
    {''.join(question_cards)}
    {answers_section}
</body>
</html>"""


def render_questions_pdf(payload: QuestionPdfRequest, subject_name: str | None = None) -> bytes:
    """Render a QuestionPdfRequest into print-ready A4 PDF bytes."""
    resolved_subject = (subject_name or payload.subject_name or "Subject").strip()
    html_doc = _build_html(payload, resolved_subject)

    bio = io.BytesIO()
    story = pymupdf.Story(html=html_doc)
    writer = pymupdf.DocumentWriter(bio)
    mediabox = pymupdf.paper_rect("a4")
    # Leave comfortable margins for header/footer
    where = mediabox + (48, 56, -48, -56)

    more = 1
    while more:
        device = writer.begin_page(mediabox)
        more, _ = story.place(where)
        story.draw(device)
        writer.end_page()
    writer.close()

    # Add subtle header & page numbers and compress the final PDF
    doc = pymupdf.open(stream=bio.getvalue(), filetype="pdf")
    total_pages = len(doc)
    header_text = f"{resolved_subject}  |  {payload.difficulty.upper()} Practice Questions"

    for idx, page in enumerate(doc, start=1):
        rect = page.rect
        if idx > 1:
            page.insert_text(
                (48, 34),
                header_text[:95],
                fontsize=8,
                color=(0.45, 0.5, 0.56),
            )
            page.draw_line((48, 40), (rect.width - 48, 40), color=(0.85, 0.88, 0.92), width=0.5)

        footer_left = "Generated by Study Agent"
        footer_right = f"Page {idx} of {total_pages}"
        page.draw_line(
            (48, rect.height - 42),
            (rect.width - 48, rect.height - 42),
            color=(0.85, 0.88, 0.92),
            width=0.5,
        )
        page.insert_text(
            (48, rect.height - 28),
            footer_left,
            fontsize=8,
            color=(0.45, 0.5, 0.56),
        )
        page.insert_text(
            (rect.width - 108, rect.height - 28),
            footer_right,
            fontsize=8,
            color=(0.45, 0.5, 0.56),
        )

    out_bytes = doc.tobytes(garbage=4, deflate=True)
    doc.close()
    return out_bytes
