"""Extract main body text from PDF, DOCX and PPTX.

pip install pymupdf python-docx python-pptx
OCR (image pages) also needs Tesseract installed on your system.
"""
import re
import sys
from collections import Counter
from pathlib import Path

import pymupdf
from docx import Document
from docx.table import Table
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE, PP_PLACEHOLDER

MARGIN = 0.10         # top/bottom 10% of a PDF page = header/footer zone
OCR_LANG = "eng+ind"  # needs both Tesseract language packs
OCR_MIN_CHARS = 100   # pages with images and less text than this get OCR

PAGE_NUM = re.compile(
    r"^(?:(?:page|halaman|hal\.?)\s*)?[-–—]?\s*(?:\d+|[ivxl]+)\s*[-–—]?"
    r"(?:\s*(?:of|/|dari)\s*\d+)?$",
    re.IGNORECASE,
)
BULLET = re.compile(r"^(?:[•◦▪‣●○■□➢➤❖✓✔\uf000-\uf0ff]\s*|[-–*]\s+)")


def _key(text):
    """Ignore digits so 'Chapter 1 | 5' and 'Chapter 1 | 6' match."""
    return re.sub(r"\d+", "#", " ".join(text.split()).lower())


def _page(number, paragraphs):
    return {"page": number, "paragraphs": paragraphs}


def _needs_ocr(page):
    chars = len(page.get_text().strip())
    has_graphics = bool(page.get_images()) or len(page.get_drawings()) > 50
    return chars == 0 or (chars < OCR_MIN_CHARS and has_graphics)


def _page_blocks(page, number):
    textpage = None
    if _needs_ocr(page):
        try:
            textpage = page.get_textpage_ocr(language=OCR_LANG, dpi=300, full=True)
        except Exception as error:
            print(f"Warning: OCR failed on page {number}: {error}", file=sys.stderr)

    top = page.rect.height * MARGIN
    bottom = page.rect.height - top
    blocks = []
    for _, y0, _, y1, raw, _, kind in page.get_text("blocks", sort=True, textpage=textpage):
        if kind != 0:
            continue
        lines = (BULLET.sub("", line.strip()) for line in raw.splitlines())
        text = " ".join(" ".join(lines).split())
        if text:
            blocks.append((text, y1 <= top or y0 >= bottom))
    return blocks


def _read_pdf(path):
    with pymupdf.open(path) as doc:
        # landscape pages are most likely exported slides
        is_slides = len(doc) > 0 and doc[0].rect.width > doc[0].rect.height
        pages = [_page_blocks(page, i) for i, page in enumerate(doc, 1)]

    # slides repeat titles often, so require more repeats before removing
    ratio = 0.6 if is_slides else 0.3
    seen = Counter(k for p in pages for k in {_key(t) for t, edge in p if edge})
    repeated = {k for k, n in seen.items() if n >= max(2, len(pages) * ratio)}

    return [
        _page(number, [
            text
            for text, edge in blocks
            if not (edge and (PAGE_NUM.match(text) or _key(text) in repeated))
        ])
        for number, blocks in enumerate(pages, 1)
    ]


def _read_docx(path):
    # headers and footers live outside the body, so they're skipped already
    def walk(container):
        for item in container.iter_inner_content():
            if isinstance(item, Table):
                for row in item.rows:
                    cells, previous = [], None
                    for cell in row.cells:
                        if cell._tc is previous:  # merged cell
                            continue
                        previous = cell._tc
                        cells.append(" ".join(walk(cell)))
                    if any(cells):
                        yield " ".join(filter(None, cells))
            else:
                style = item.style.name if item.style is not None else ""
                if style.lower().startswith("toc"):  # table of contents
                    continue
                if item.text.strip():
                    yield item.text.strip()

    # Word files do not store page numbers, so page is None
    return [_page(None, list(walk(Document(path))))]


def _read_pptx(path):
    skip = {
        PP_PLACEHOLDER.SLIDE_NUMBER,
        PP_PLACEHOLDER.DATE,
        PP_PLACEHOLDER.FOOTER,
        PP_PLACEHOLDER.HEADER,
    }

    def walk(shapes):
        # reading order: top to bottom, then left to right
        for shape in sorted(shapes, key=lambda s: (s.top or 0, s.left or 0)):
            if shape.is_placeholder and shape.placeholder_format.type in skip:
                continue
            if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
                yield from walk(shape.shapes)
            elif shape.has_text_frame:
                for para in shape.text_frame.paragraphs:
                    text = " ".join(para.text.split())
                    if text:
                        yield text
            elif getattr(shape, "has_table", False):
                for row in shape.table.rows:
                    cells = [" ".join(c.text.split()) for c in row.cells if not c.is_spanned]
                    if any(cells):
                        yield " ".join(filter(None, cells))

    return [
        _page(number, list(walk(slide.shapes)))
        for number, slide in enumerate(Presentation(path).slides, 1)
    ]


READERS = {".pdf": _read_pdf, ".docx": _read_docx, ".pptx": _read_pptx}


def extract_pages(path):
    """Return [{"page": 1, "paragraphs": ["...", "..."]}, ...]."""
    suffix = Path(path).suffix.lower()
    if suffix not in READERS:
        raise ValueError(f"Unsupported file type: {suffix}")
    return READERS[suffix](path)


def extract_text(path):
    return "\n".join(p for page in extract_pages(path) for p in page["paragraphs"])