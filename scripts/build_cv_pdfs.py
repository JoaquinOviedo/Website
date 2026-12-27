"""Build selectable, linked, one-column A4 PDFs from cv_content.py."""

from html import escape
from pathlib import Path

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Flowable, HRFlowable, Image as RLImage, KeepTogether, Paragraph, SimpleDocTemplate, Spacer

from cv_content import CONTACT, CV, CV_HARVARD, CV_VARIANTS, PROFILE_IMAGE, ROOT

PUBLIC = ROOT / "public" / "cv"; OUTPUT = ROOT / "output" / "pdf"; TMP = ROOT / "tmp" / "cv-build"
for folder in (PUBLIC, OUTPUT, TMP): folder.mkdir(parents=True, exist_ok=True)

for family, files in {"CVArial": ("arial", "arialbd", "ariali"), "CVTimes": ("times", "timesbd", "timesi")}.items():
    for suffix, name in zip(("", "-Bold", "-Italic"), files):
        pdfmetrics.registerFont(TTFont(f"{family}{suffix}", f"C:/Windows/Fonts/{name}.ttf"))
    # Without the family mapping, <b> inside paragraphs silently renders as regular text.
    pdfmetrics.registerFontFamily(family, normal=family, bold=f"{family}-Bold", italic=f"{family}-Italic", boldItalic=f"{family}-Bold")


def crop_photo():
    target = TMP / "profile-square-pdf.jpg"
    image = Image.open(PROFILE_IMAGE).convert("RGB")
    side = min(image.size); left = (image.width - side) // 2
    top = max(0, min((image.height - side) // 2 - 70, image.height - side))
    image.crop((left, top, left + side, top + side)).resize((900, 900), Image.Resampling.LANCZOS).save(target, quality=92, optimize=True)
    return target


def make_styles():
    base = getSampleStyleSheet()["Normal"]
    return {
        "name": ParagraphStyle("CVName", parent=base, fontName="CVArial-Bold", fontSize=17.5, leading=19, alignment=TA_CENTER, spaceAfter=0),
        "title": ParagraphStyle("CVTitle", parent=base, fontName="CVArial-Bold", fontSize=10.1, leading=12, textColor=colors.HexColor("#464646"), alignment=TA_CENTER, spaceAfter=2),
        "contact": ParagraphStyle("CVContact", parent=base, fontName="CVArial", fontSize=8.6, leading=10.4, alignment=TA_CENTER, spaceAfter=1),
        "section": ParagraphStyle("CVSection", parent=base, fontName="CVArial-Bold", fontSize=10.3, leading=12, spaceBefore=4.3, spaceAfter=1),
        "body": ParagraphStyle("CVBody", parent=base, fontName="CVArial", fontSize=9.7, leading=11.55, spaceAfter=1),
        "heading": ParagraphStyle("CVHeading", parent=base, fontName="CVArial-Bold", fontSize=9.8, leading=11.3, spaceBefore=1.5, spaceAfter=0.3),
        "sub": ParagraphStyle("CVSub", parent=base, fontName="CVArial-Italic", fontSize=9.2, leading=10.5, textColor=colors.HexColor("#505050"), spaceAfter=0.4),
        "bullet": ParagraphStyle("CVBullet", parent=base, fontName="CVArial", fontSize=9.5, leading=11.2, leftIndent=11, bulletIndent=2, bulletFontName="CVArial", bulletFontSize=9.5, spaceAfter=0.75),
        "compact": ParagraphStyle("CVCompact", parent=base, fontName="CVArial", fontSize=9.35, leading=11.0, spaceAfter=0.5),
    }


def harvard_styles():
    """Same hierarchy in black Times, slightly larger because the serif face runs narrower."""
    styles = make_styles()
    for item in styles.values():
        item.fontName = item.fontName.replace("CVArial", "CVTimes")
        item.textColor = colors.black
        if item.name != "CVName":
            item.fontSize += 0.8; item.leading += 1.1
    styles["bullet"].bulletFontName = "CVTimes"
    return styles


class SplitLine(Flowable):
    """Title on the left and dates on the right, on one baseline and in reading order."""

    def __init__(self, left, right, style):
        super().__init__(); self.left, self.right, self.style = left, right, style

    def getSpaceBefore(self): return self.style.spaceBefore

    def wrap(self, width, height):
        self.width = width
        used = sum(pdfmetrics.stringWidth(text, font, self.style.fontSize) for text, font in ((self.left, "CVTimes-Bold"), (self.right, "CVTimes")))
        if used + 8 > width: raise ValueError(f"Heading does not fit on one line: {self.left}")
        return width, self.style.leading

    def draw(self):
        baseline = self.style.leading - self.style.fontSize
        self.canv.setFont("CVTimes-Bold", self.style.fontSize); self.canv.drawString(0, baseline, self.left)
        self.canv.setFont("CVTimes", self.style.fontSize); self.canv.drawRightString(self.width, baseline, self.right)


def split_heading(story, style, title, period, subtitle=None):
    block = [SplitLine(title, period, style["heading"])]
    if subtitle: block.append(Paragraph(escape(subtitle), style["sub"]))
    story.append(KeepTogether(block))


def section(story, style, title):
    story.append(Paragraph(escape(title), style["section"]))
    story.append(HRFlowable(width="100%", thickness=0.45, color=colors.HexColor("#777777"), spaceBefore=0, spaceAfter=1.2))


def heading(story, style, title, period=None, subtitle=None):
    label = escape(title)
    if period:
        label += f" <font color='#505050'>| {escape(period)}</font>"
    block = [Paragraph(label, style["heading"])]
    if subtitle: block.append(Paragraph(escape(subtitle), style["sub"]))
    story.append(KeepTogether(block))


def bullet(story, style, text):
    story.append(Paragraph(escape(text), style["bullet"], bulletText="•"))


def build(locale, target, data=None):
    data = data or CV[locale]; story = []
    harvard = data.get("layout") == "harvard"
    style = harvard_styles() if harvard else make_styles()
    entry = split_heading if harvard else heading
    if data["photo"]:
        photo = RLImage(str(crop_photo()), width=27*mm, height=27*mm); photo.hAlign = "CENTER"
        story.extend([photo, Spacer(1, 2)])
    story.append(Paragraph(escape(CONTACT["name"]), style["name"]))
    story.append(Paragraph(escape(data["title"]), style["title"]))
    contact = (
        f'{CONTACT["location"]} | <link href="mailto:{CONTACT["email"]}">{CONTACT["email"]}</link> | '
        f'<link href="{CONTACT["linkedin_url"]}">{CONTACT["linkedin_label"]}</link> | '
        f'<link href="{CONTACT["github_url"]}">{CONTACT["github_label"]}</link>'
    )
    story.append(Paragraph(contact, style["contact"]))
    story.append(Paragraph(f'<link href="{data["portfolio_url"]}">{CONTACT["portfolio_label"]}</link>', style["contact"]))
    story.append(HRFlowable(width="100%", thickness=0.45, color=colors.HexColor("#777777"), spaceBefore=0, spaceAfter=0))

    section(story, style, data["sections"]["summary"]); story.append(Paragraph(escape(data["summary"]), style["body"]))
    section(story, style, data["sections"]["experience"])
    exp = data["experience"]; entry(story, style, exp["company"], exp["period"], exp["role"])
    for text in exp["bullets"]: bullet(story, style, text)
    section(story, style, data["sections"]["projects"])
    for project in data["projects"]:
        entry(story, style, project["heading"], project["period"])
        for text in project["bullets"]: bullet(story, style, text)
    section(story, style, data["sections"]["education"])
    for degree, school, period, detail in data["education"]:
        if harvard: entry(story, style, school, period, f"{degree} | {detail}" if detail else degree)
        else: entry(story, style, degree, period, f"{school} | {detail}" if detail else school)
    section(story, style, data["sections"]["skills"])
    for label, value in data["skills"]:
        story.append(Paragraph(f"<b>{escape(label)}:</b> {escape(value)}", style["compact"]))
    section(story, style, data["sections"]["languages"])
    story.append(Paragraph(escape(data["languages"]), style["compact"])); story.append(Paragraph(escape(data["training"]), style["compact"]))

    doc = SimpleDocTemplate(str(target), pagesize=A4, leftMargin=0.65*inch, rightMargin=0.65*inch, topMargin=0.50*inch, bottomMargin=0.46*inch, title=f'{CONTACT["name"]} - {"Currículum" if locale == "es" else "Resume"}', author=CONTACT["name"], subject=data["title"], lang="es-AR" if locale == "es" else "en-US")
    doc.build(story)


if __name__ == "__main__":
    for locale in ("es", "en"):
        data = CV[locale]; target = PUBLIC / data["pdf_filename"]
        build(locale, target); (OUTPUT / data["pdf_filename"]).write_bytes(target.read_bytes())
        print(target)
    variant_public = PUBLIC / "variants"; variant_output = OUTPUT / "variants"
    variant_public.mkdir(parents=True, exist_ok=True); variant_output.mkdir(parents=True, exist_ok=True)
    for localized in CV_VARIANTS.values():
        for locale, data in localized.items():
            target = variant_public / data["pdf_filename"]
            build(locale, target, data)
            (variant_output / data["pdf_filename"]).write_bytes(target.read_bytes())
            print(target)
    # Harvard/ATS files are for applications, so they stay out of the deployed public folder.
    harvard = ROOT / "documents" / "cv" / "harvard"; harvard.mkdir(parents=True, exist_ok=True)
    for localized in CV_HARVARD.values():
        for locale, data in localized.items():
            build(locale, harvard / data["pdf_filename"], data)
            print(harvard / data["pdf_filename"])
