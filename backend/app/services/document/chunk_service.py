"""Group paragraphs into chunks to reduce the number of embedding requests."""

MAX_CHARS = 1500  # target chunk size, roughly 375 tokens


def chunk_paragraphs(pages, max_chars=MAX_CHARS):
    """Take the output of extract_pages() and return a list of chunks.

    Neighboring paragraphs are merged up to max_chars. A single paragraph
    longer than that stays whole.
    """
    chunks = []
    parts, size, start, end = [], 0, None, None

    def flush():
        if parts:
            content = "\n".join(parts)
            chunks.append({
                "chunk_index": len(chunks),
                "content": content,
                "page_start": start,  # None for DOCX
                "page_end": end,
                "token_count": max(1, len(content) // 4),  # rough estimate
            })

    for page in pages:
        for paragraph in page["paragraphs"]:
            if parts and size + len(paragraph) + 1 > max_chars:
                flush()
                parts, size = [], 0
            if not parts:
                start = page["page"]
            parts.append(paragraph)
            size += len(paragraph) + 1
            end = page["page"]

    flush()
    return chunks