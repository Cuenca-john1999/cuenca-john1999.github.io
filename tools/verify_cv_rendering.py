"""Independent rendering and content verification of actual CV PDFs.

PyMuPDF renders/extracts the bytes produced by JavaScript, and OpenCV decodes
the rasterized QR rather than trusting its underlying vector commands.
"""
from pathlib import Path
import json
import re
import unicodedata
import cv2
import numpy as np
import fitz

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-output"
PORTFOLIO = "https://cuenca-john1999.github.io/"
ANNEX = ("Anexo de competencias", "Skills appendix", "Kompetenzanhang")

def norm(text):
    text = unicodedata.normalize("NFD", text.casefold())
    text = "".join(c for c in text if not unicodedata.combining(c))
    return " ".join(re.sub(r"[^a-z0-9]+", " ", text).split())

def check_qr(doc, name):
    assert len(doc) >= 2, name + ": missing QR page"
    page = doc[1]
    # The generated QR is on page two at x=44..88.4, y=2..46.4
    # (PDF origin at bottom left). Include its quiet zone.
    clip = fitz.Rect(42, page.rect.height - 48, 91, page.rect.height)
    for dpi in (300, 450):
        pix = page.get_pixmap(dpi=dpi, clip=clip, colorspace=fitz.csGRAY, alpha=False)
        image = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
        decoded, _, _ = cv2.QRCodeDetector().detectAndDecode(image)
        if decoded == PORTFOLIO:
            return
    raise AssertionError(name + ": QR missing, unreadable, or incorrect destination")

def check_page(page, name, application):
    words = page.get_text("words", clip=fitz.INFINITE_RECT())
    assert words, name + ": blank or non-extractable page"
    for word in words:
        x0, y0, x1, y1 = word[:4]
        assert -0.5 <= x0 <= x1 <= page.rect.width + 0.5 and -0.5 <= y0 <= y1 <= page.rect.height + 0.5, (name, "word out of page", word)
    if application:
        assert abs(page.rect.width - 595) < 0.5 and abs(page.rect.height - 842) < 0.5, name + ": not A4"
        lines = []
        for block in page.get_text("dict", clip=fitz.INFINITE_RECT())["blocks"]:
            for line in block.get("lines", []):
                if not any(span["text"].strip() for span in line["spans"]):
                    continue
                rect = fitz.Rect(line["bbox"])
                assert rect.x0 >= 42 and rect.x1 <= 553, (name, "line outside horizontal margin", rect)
                lines.append((rect, "".join(s["text"] for s in line["spans"])))
        for i, (a, at) in enumerate(lines):
            for b, bt in lines[i+1:]:
                shared = a & b
                # Allow small intersections of font ascent/descent bounding
                # boxes; substantial ink-region overlaps are not accepted.
                assert shared.is_empty or shared.width <= 3 or shared.height <= 2.5, (name, "overlapping lines", at, bt)
    return page.get_text("text", sort=False)

def verify():
    manifest = json.loads((OUT / "application-pdf-manifest.json").read_text(encoding="utf-8"))
    paths = sorted({p for lang in ("es", "de", "en") for p in (ROOT / "assets/documents" / lang).glob("*.pdf")} | set((ROOT / "assets/documents").glob("Jhon_M_Cuenca_CV_*.pdf")) | {p for lang in ("en", "de") for p in (ROOT / "assets/documents/reviewed" / lang).glob("*.pdf")} | set(OUT.glob("custom-cv-*.pdf")))
    assert paths and manifest
    verified = set()
    pages = 0
    qrs = 0
    for path in paths:
        name = path.name
        application = name in manifest
        reviewed = path.parent.parent.name == "reviewed"
        with fitz.open(path) as doc:
            assert doc.is_pdf and not doc.is_repaired and not doc.needs_pass and len(doc) > 0, name + ": malformed PDF"
            if name.startswith("custom-cv-"):
                check_qr(doc, name)
                qrs += 1
            text = []
            for i, page in enumerate(doc):
                page_name = f"{name} page {i+1}"
                text.append(check_page(page, page_name, application or reviewed))
                prefix = "reviewed-" if reviewed else ""
                page.get_pixmap(dpi=110, alpha=False).save(OUT / f"pdf-{prefix}{path.parent.name}-{path.stem}-{i+1:02}.png")
                pages += 1
            if application:
                expected = manifest[name]
                annex = next((i for i, t in enumerate(text) if any(label in t for label in ANNEX)), len(text))
                body = norm("\n".join(text[:annex]))
                for entry in expected["entries"]:
                    claim = entry["name"] + (": " + entry["detail"] if entry["detail"] else ".")
                    assert norm(claim) in body, (name, "missing or incomplete body claim", entry["id"])
                if expected["extended"]:
                    assert annex >= 2 and annex < len(text), name + ": appendix missing"
                    appendix = norm("\n".join(text[annex:]))
                    for entry in expected["entries"]:
                        assert norm(entry["name"]) in appendix, (name, "missing appendix entry", entry["id"])
                else:
                    assert annex == len(text), name + ": unexpected appendix"
                if expected["reference"]:
                    assert len(doc) == 2, name + ": reference CV should fit on two pages"
                    # This regression is specifically for the earlier mostly
                    # empty first page: its body must reach the lower third.
                    body_words = [w for w in doc[0].get_text("words") if w[1] > 45 and w[3] < 790]
                    assert body_words and max(w[3] for w in body_words) >= 560, name + ": first page under-filled"
                verified.add(name)
    assert verified == set(manifest), "application samples missing"
    print(f"Independent PDF rendering: {len(paths)} files, {pages} pages, {qrs} QR decodes, {len(verified)} full-body application checks")

if __name__ == "__main__":
    verify()
