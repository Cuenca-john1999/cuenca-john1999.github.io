#!/usr/bin/env python3
"""Add the verified GCP course to curated Spanish CV PDFs without regenerating them.

Run with --source-dir and --output-dir for an isolated review first.  Existing
GCP entries are left untouched.  Text size, page count, rules, footers, and the
other pages are retained.  A small amount of blank space before section
headings may be used on crowded two-page CVs.
"""

from __future__ import annotations

import argparse
from collections import Counter
import json
from pathlib import Path
import re

import fitz


HEADING = "FORMACIÓN ESPECIALIZADA"
REGULAR = Path("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf")
BOLD = Path("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf")
COURSE_REST = (
    "(The Global Health Network) — Buenas Prácticas Clínicas (BPC/GCP), "
    "ICH E6(R3), certificado del curso, 05/12/2026."
)


def page_lines(page):
    return sorted(
        [line for block in page.get_text("dict")["blocks"] if block["type"] == 0
         for line in block["lines"]],
        key=lambda line: (line["bbox"][1], line["bbox"][0]),
    )


def text_of(line):
    return "".join(span["text"] for span in line["spans"])


def tokens(text):
    return Counter(re.findall(r"\S+", text))


def retain_band(source, page_number, start, end):
    """Retain real content in a band, instead of hiding duplicate text by clipping."""
    band = fitz.open()
    band.insert_pdf(source, from_page=page_number, to_page=page_number)
    page = band[0]
    if start > 0:
        page.add_redact_annot(fitz.Rect(0, 0, page.rect.width, start), fill=None)
    if end < page.rect.height:
        page.add_redact_annot(fitz.Rect(0, end, page.rect.width, page.rect.height), fill=None)
    page.apply_redactions(images=2, graphics=2, text=0)
    return band


def course_words(master):
    institution = "GLOBAL HEALTH TRAINING CENTRE" if master else "Global Health Training Centre"
    return [(word, "gcpBold") for word in institution.split()] + [
        (word, "gcpRegular") for word in COURSE_REST.split()
    ]


def wrap_words(words, font_objects, size, width):
    space = font_objects["gcpRegular"].text_length(" ", fontsize=size)
    lines, line, length = [], [], 0.0
    for word, font_name in words:
        word_length = font_objects[font_name].text_length(word, fontsize=size)
        proposed = length + (space if line else 0) + word_length
        if line and proposed > width:
            lines.append(line)
            line, length = [], 0.0
        if line:
            length += space
        line.append((word, font_name, word_length))
        length += word_length
    if line:
        lines.append(line)
    return lines, space


def add_course_to_pdf(source_path, output_path):
    source = fitz.open(source_path)
    if "E6(R3)" in "\n".join(page.get_text() for page in source):
        return {"file": source_path.name, "status": "already_present", "pages": len(source)}

    candidates = [i for i, page in enumerate(source) if HEADING in page.get_text()]
    if len(candidates) != 1:
        raise ValueError(f"Expected one course section: {source_path.name}")
    index = candidates[0]
    page = source[index]
    lines = page_lines(page)
    heading_index = next(i for i, line in enumerate(lines) if text_of(line) == HEADING)
    first = lines[heading_index + 1]
    size = first["spans"][0]["size"]
    baseline = first["spans"][0]["origin"][1]
    leadings = []
    for previous, following in zip(lines, lines[1:]):
        if text_of(following).lstrip().startswith("•"):
            continue
        if any(abs(span["size"] - size) > 0.02
               for line in (previous, following) for span in line["spans"]):
            continue
        distance = following["spans"][0]["origin"][1] - previous["spans"][0]["origin"][1]
        if 11 <= distance <= 16:
            leadings.append(round(distance, 3))
    if not leadings:
        raise ValueError(f"Cannot determine original line spacing: {source_path.name}")
    leading = Counter(leadings).most_common(1)[0][0]
    if not 11 <= leading <= 16:
        raise ValueError(f"Unexpected leading {leading}: {source_path.name}")
    bullet_x = first["spans"][0]["origin"][0]
    body_x = bullet_x + 8.0
    right = 548.55
    insertion = first["bbox"][1] - 1.0
    master = len(source) == 6
    fonts = {"gcpRegular": fitz.Font(fontfile=str(REGULAR)),
             "gcpBold": fitz.Font(fontfile=str(BOLD))}
    words = course_words(master)
    new_lines, space = wrap_words(words, fonts, size, right - body_x)
    if len(new_lines) != 2:
        raise ValueError(f"Course would take {len(new_lines)} lines: {source_path.name}")
    addition = leading * len(new_lines) + (8.0 if master else 3.5)

    # Keep the footer at its original position.  The text remains inside the
    # established content area; only whitespace is reduced where necessary.
    footer_start = 800.0
    body_bottom = max(line["bbox"][3] for line in lines if line["bbox"][1] < footer_start)
    for info in page.get_image_info():
        rect = fitz.Rect(info["bbox"])
        if rect.y0 < footer_start:
            body_bottom = max(body_bottom, rect.y1)
    reduction_needed = max(0.0, body_bottom + addition - 785.0)
    events = []
    reductions = []
    # Only use actual empty space before headings, excluding the page heading.
    for i, line in enumerate(lines):
        if reduction_needed <= 0.001:
            break
        if line["bbox"][1] < 100 or line["bbox"][1] >= footer_start:
            continue
        if not any(span["size"] >= 12 and "Bold" in span["font"] for span in line["spans"]):
            continue
        previous = [other["bbox"][3] for other in lines[:i]
                    if other["bbox"][3] < line["bbox"][1]]
        if not previous:
            continue
        previous_bottom = max(previous)
        # Include graphic content so a cut cannot touch a rule or an image.
        for drawing in page.get_drawings():
            rect = drawing["rect"]
            if previous_bottom < rect.y1 < line["bbox"][1]:
                previous_bottom = rect.y1
        gap = line["bbox"][1] - previous_bottom
        minimum_gap = 12.0 if gap > 24 else 8.0
        available = max(0.0, gap - minimum_gap)
        amount = min(reduction_needed, available)
        if amount > 0.001:
            cut = previous_bottom + 0.5
            events.append((cut, -amount))
            reductions.append({"heading": text_of(line), "points": round(amount, 3)})
            reduction_needed -= amount
    if reduction_needed > 0.001:
        raise ValueError(f"Insufficient whitespace without changing typography: {source_path.name}")

    offset_before_insertion = sum(change for cut, change in events if cut < insertion)
    events.append((insertion, addition))
    events.sort()
    offset_before_footer = sum(change for _, change in events)
    events.append((footer_start, -offset_before_footer))

    replacement = fitz.open()
    new_page = replacement.new_page(width=page.rect.width, height=page.rect.height)
    new_page.insert_font(fontname="gcpRegular", fontfile=str(REGULAR))
    new_page.insert_font(fontname="gcpBold", fontfile=str(BOLD))

    def draw_course():
        new_baseline = baseline + offset_before_insertion
        new_page.insert_text((bullet_x, new_baseline), "•", fontname="gcpRegular", fontsize=size)
        for number, line in enumerate(new_lines):
            x = body_x
            y = new_baseline + number * leading
            line_space = space
            if number < len(new_lines) - 1 and len(line) > 1:
                line_space = (right - body_x - sum(word[2] for word in line)) / (len(line) - 1)
            for word, font_name, width in line:
                new_page.insert_text((x, y), word, fontname=font_name, fontsize=size)
                x += width + line_space

    bands = []
    start, offset = 0.0, 0.0
    for end, change in events + [(page.rect.height, 0.0)]:
        if end > start:
            band = retain_band(source, index, start, end)
            clip = fitz.Rect(0, start, page.rect.width, end)
            target = fitz.Rect(0, start + offset, page.rect.width, end + offset)
            new_page.show_pdf_page(target, band, 0, clip=clip, keep_proportion=False)
            bands.append((start, end, offset))
            band.close()
        if end == insertion:
            draw_course()
        offset += change
        start = end

    for link in page.get_links():
        item = {key: value for key, value in link.items() if key not in ("xref", "id")}
        rect = fitz.Rect(item["from"])
        movement = next(delta for start, end, delta in bands if start <= rect.y0 < end)
        item["from"] = rect + fitz.Rect(0, movement, 0, movement)
        new_page.insert_link(item)

    expected_extra = tokens("• " + " ".join(word for word, _ in words))
    before_tokens, after_tokens = tokens(page.get_text()), tokens(new_page.get_text())
    if before_tokens - after_tokens:
        raise ValueError(f"Original text missing: {source_path.name}: {before_tokens - after_tokens}")
    if after_tokens - before_tokens != expected_extra:
        raise ValueError(f"Unexpected text added: {source_path.name}: "
                         f"{after_tokens - before_tokens} / expected {expected_extra}")

    source.delete_page(index)
    source.insert_pdf(replacement, start_at=index)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    source.save(output_path, garbage=4, deflate=True)
    checked = fitz.open(output_path)
    assert len(checked) == len(source)
    assert "E6(R3)" in checked[index].get_text()
    return {"file": source_path.name, "status": "updated", "pages": len(checked),
            "changed_page": index + 1, "font_size": size, "leading": leading,
            "added_points": round(addition, 3), "whitespace_adjustments": reductions}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--only", help="One PDF filename for a focused preview")
    args = parser.parse_args()
    if args.source_dir.resolve() == args.output_dir.resolve():
        parser.error("Use a separate output directory, review the result, then copy it into place.")
    files = sorted(args.source_dir.glob(args.only or "*.pdf"))
    if not files:
        parser.error("No source PDFs matched.")
    for path in files:
        print(json.dumps(add_course_to_pdf(path, args.output_dir / path.name), ensure_ascii=False))


if __name__ == "__main__":
    main()
