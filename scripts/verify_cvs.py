"""Structural and text checks for the generated CV deliverables."""

import re
import sys
import zipfile
from pathlib import Path

from docx import Document
from pypdf import PdfReader

from cv_content import CONTACT, CV, CV_HARVARD, CV_VARIANTS, ROOT

MAX_BYTES = 2_500_000
REQUIRED = [CONTACT["name"], CONTACT["email"], CONTACT["portfolio_label"], "Circo Studio", "WIRIN"]
FORBIDDEN = ["(cid:", "English: B2", "Inglés B2"]


def fail(message):
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


def verify_facts(data, text, path):
    """Every fact must be extractable, in section order, the way an ATS reads it."""
    flat = re.sub(r"\s+", "", text)
    facts = [data["title"], data["summary"], data["experience"]["role"], data["experience"]["period"], data["languages"], data["training"]]
    facts += data["experience"]["bullets"]
    for project in data["projects"]: facts += [project["heading"], project["period"], *project["bullets"]]
    for entry in data["education"]: facts += [value for value in entry if value]
    for label, value in data["skills"]: facts += [label, value]
    for fact in facts:
        if re.sub(r"\s+", "", fact) not in flat:
            fail(f"Text not extractable in {path}: {fact}")
    positions = [flat.find(re.sub(r"\s+", "", title)) for title in data["sections"].values()]
    if -1 in positions or positions != sorted(positions):
        fail(f"Sections missing or out of reading order in {path}")


def verify_pdf(locale, path, data):
    if not path.exists() or path.stat().st_size >= MAX_BYTES:
        fail(f"Missing or oversized PDF: {path}")
    reader = PdfReader(path)
    if len(reader.pages) != 1:
        fail(f"PDF must have exactly one page: {path}")
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    verify_facts(data, text, path)
    for expected in REQUIRED:
        if expected not in text:
            fail(f"Missing '{expected}' in {path}")
    for forbidden in FORBIDDEN:
        if forbidden in text:
            fail(f"Forbidden text '{forbidden}' in {path}")
    image_count = sum(len(page.images) for page in reader.pages)
    if image_count != (1 if data["photo"] else 0):
        fail(f"Unexpected image count in {path}: {image_count}")
    links = sum(len(page.get("/Annots", [])) for page in reader.pages)
    if links < 4:
        fail(f"Expected email and three public links in {path}")
    print(f"OK PDF {locale}: 1 page, {path.stat().st_size} bytes, {links} links")


def verify_docx(locale, path, data):
    if not path.exists() or path.stat().st_size >= MAX_BYTES:
        fail(f"Missing or oversized DOCX: {path}")
    doc = Document(path)
    if doc.tables:
        fail(f"ATS DOCX must not contain tables: {path}")
    text = "\n".join(p.text for p in doc.paragraphs)
    verify_facts(data, text, path)
    for expected in REQUIRED:
        if expected not in text:
            fail(f"Missing '{expected}' in {path}")
    for forbidden in FORBIDDEN:
        if forbidden in text:
            fail(f"Forbidden text '{forbidden}' in {path}")
    with zipfile.ZipFile(path) as archive:
        document_xml = archive.read("word/document.xml").decode("utf-8")
        rels = archive.read("word/_rels/document.xml.rels").decode("utf-8")
    drawings = len(re.findall(r"<w:drawing", document_xml))
    if drawings != (1 if data["photo"] else 0):
        fail(f"Unexpected drawing count in {path}: {drawings}")
    if rels.count("TargetMode=\"External\"") < 4:
        fail(f"Expected email and three public links in {path}")
    print(f"OK DOCX {locale}: no tables, {drawings} image(s), {path.stat().st_size} bytes")


if __name__ == "__main__":
    for locale, data in CV.items():
        verify_pdf(locale, ROOT / "public" / "cv" / data["pdf_filename"], data)
        verify_docx(locale, ROOT / "documents" / "cv" / data["filename"], data)
    for data in CV.values():
        public = ROOT / "public" / "cv" / data["pdf_filename"]
        copy = ROOT / "output" / "pdf" / data["pdf_filename"]
        if public.read_bytes() != copy.read_bytes():
            fail(f"Verified copy differs from public PDF: {copy}")
    for localized in CV_VARIANTS.values():
        for locale, data in localized.items():
            pdf = ROOT / "public" / "cv" / "variants" / data["pdf_filename"]
            docx = ROOT / "documents" / "cv" / "variants" / data["filename"]
            verify_pdf(locale, pdf, data)
            verify_docx(locale, docx, data)
            copy = ROOT / "output" / "pdf" / "variants" / data["pdf_filename"]
            if pdf.read_bytes() != copy.read_bytes():
                fail(f"Verified copy differs from public PDF: {copy}")
    harvard = ROOT / "documents" / "cv" / "harvard"
    for localized in CV_HARVARD.values():
        for locale, data in localized.items():
            verify_pdf(locale, harvard / data["pdf_filename"], data)
            verify_docx(locale, harvard / data["filename"], data)
    print("All CV checks passed.")
