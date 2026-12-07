"""Create the CW2 front-end evidence PDFs and a clean Angular source archive."""
from __future__ import annotations

import argparse
from html import escape
from itertools import groupby
import re
import textwrap
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Image, PageBreak, Paragraph, Preformatted, SimpleDocTemplate, Spacer, Table, TableStyle,
    XPreformatted
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "cw2"
BLUE = colors.HexColor("#286497")
PALE = colors.HexColor("#edf3f8")
DARK = colors.HexColor("#18334d")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle("CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold",
                          fontSize=25, leading=31, textColor=BLUE, alignment=TA_CENTER, spaceAfter=12))
styles.add(ParagraphStyle("CoverSub", parent=styles["Normal"], fontName="Helvetica",
                          fontSize=12, leading=17, alignment=TA_CENTER, textColor=DARK))
styles.add(ParagraphStyle("H1Blue", parent=styles["Heading1"], fontName="Helvetica-Bold",
                          fontSize=17, leading=22, textColor=BLUE, spaceBefore=10, spaceAfter=8))
styles.add(ParagraphStyle("H2Blue", parent=styles["Heading2"], fontName="Helvetica-Bold",
                          fontSize=12.5, leading=16, textColor=BLUE, spaceBefore=9, spaceAfter=6))
styles.add(ParagraphStyle("BodySmall", parent=styles["BodyText"], fontName="Helvetica",
                          fontSize=9, leading=13, spaceAfter=5))
styles.add(ParagraphStyle("TableText", parent=styles["BodyText"], fontName="Helvetica",
                          fontSize=8, leading=10))
styles.add(ParagraphStyle("TableHead", parent=styles["BodyText"], fontName="Helvetica-Bold",
                          fontSize=8.5, leading=10, textColor=colors.white))
styles.add(ParagraphStyle("CodeSmall", parent=styles["Code"], fontName="Courier",
                          fontSize=7, leading=8.2, leftIndent=0))

def figure(path, max_width, max_height):
    image = Image(str(path))
    scale = min(max_width / image.imageWidth, max_height / image.imageHeight)
    image.drawWidth, image.drawHeight = image.imageWidth * scale, image.imageHeight * scale
    return image

def P(text, style="BodySmall"):
    return Paragraph(str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"), styles[style])

def table(rows, widths, header=True):
    converted = [[P(cell, "TableHead" if header and i == 0 else "TableText") for cell in row]
                 for i, row in enumerate(rows)]
    t = Table(converted, colWidths=widths, repeatRows=1 if header else 0, hAlign="LEFT")
    commands = [("GRID", (0, 0), (-1, -1), 0.45, colors.HexColor("#80909c")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]
    if header:
        commands += [("BACKGROUND", (0, 0), (-1, 0), BLUE), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white)]
        for row in range(1, len(rows)):
            commands.append(("BACKGROUND", (0, row), (-1, row), colors.white if row % 2 else PALE))
    t.setStyle(TableStyle(commands))
    return t

def header_footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#b7c6d3"))
    canvas.line(18 * mm, 16 * mm, 192 * mm, 16 * mm)
    canvas.setFont("Helvetica-Bold", 7.5)
    canvas.setFillColor(DARK)
    canvas.drawString(18 * mm, 10 * mm, "BRAINAGE CONNECT  /  COM661 CW2")
    canvas.setFont("Helvetica", 7.5)
    canvas.drawRightString(192 * mm, 10 * mm, f"Boyu Yuan | B01089181  |  {doc.page}")
    canvas.restoreState()

def cover(title, subtitle):
    return [Spacer(1, 53 * mm), P(title, "CoverTitle"), P(subtitle, "CoverSub"),
            Spacer(1, 9 * mm), P("COM661 Full Stack Strategies and Development", "CoverSub"),
            P("Coursework 2 - Individual Front-End Application Development", "CoverSub"), PageBreak()]

def build_pdf(path, title, story):
    doc = SimpleDocTemplate(str(path), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm,
                            topMargin=18*mm, bottomMargin=21*mm, title=title, author="Boyu Yuan")
    doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)

def api_pdf():
    source = (ROOT / "docs" / "CW2_API_ENDPOINTS_SUMMARY.md").read_text(encoding="utf-8")
    sections = re.split(r"^## ", source, flags=re.M)
    story = []
    for section in sections:
        lines = section.strip().splitlines()
        title = lines[0]
        if title == "Analytics and administration":
            story.append(PageBreak())
        story.append(P(title.removeprefix("# "), "H1Blue" if title.startswith("# ") else "H2Blue"))
        for is_table, group in groupby(filter(None, lines[1:]), key=lambda line: line.startswith("|")):
            if not is_table:
                story.extend(P(line.replace("`", "")) for line in group)
                continue
            rows = [
                [cell.strip().replace("`", "") for cell in line.strip("|").split("|")]
                for line in group if not line.startswith("|---")
            ]
            widths = {
                "Request and response examples": [32, 73, 69],
                "External services": [67, 31, 76],
            }.get(title, [16, 65, 62, 31])
            story.append(table(rows, [width * mm for width in widths]))
            story.append(Spacer(1, 3 * mm))
    build_pdf(OUT / "01_CW2_API_Endpoint_Summary.pdf", "CW2 API Endpoint Summary", story)

def testing_pdf(evidence):
    automated = [
        ["Component", "Test", "Description"],
        ["App", "creates", "Creates the root application component."],
        ["AuthService", "stores the access token and user after login", "POST login response is stored in browser session state."],
        ["SampleService", "serialises search, filters and pagination into the API query", "Search, modality, status, page and page_size become query parameters."],
        ["SampleService", "uses PATCH for a partial sample edit", "A partial sample update uses PATCH with the supplied body."],
        ["SampleService", "uses PATCH for note and analysis edits", "Nested note and analysis edits use their resource routes."],
        ["SampleService", "uses DELETE to remove a sample by ID", "Delete is sent to the selected sample resource."],
        ["AdminService", "uses PUT to change account activation", "Administrator activation changes use the existing CW1 PUT endpoint."],
        ["authGuard", "redirects unauthenticated users to login", "Unauthenticated navigation returns a login UrlTree."],
    ]
    manual = [
        ["Method", "Test", "Description"],
        ["Navigate to /dashboard", "Anonymous redirect", "PASS. The browser redirects to /login."],
        ["Inspect login button", "Empty form", "PASS. Required fields disable submission."],
        ["Click Request access", "Registration navigation", "PASS. The registration form opens."],
        ["Resize to 390 px", "Mobile login layout", "PASS. The document does not overflow horizontally."],
        ["Open the sample registry", "Bearer header and pagination", "PASS with a simulated API. The browser sends the bearer header and displays page 2."],
        ["Change modality on page 2", "Pagination reset and request error", "PASS with a simulated API. The request restarts at page 1, and HTTP 503 displays the recovery message."],
    ]
    log = (evidence / "cw2-vitest.log").read_text(encoding="utf-8-sig")
    counts = re.findall(r"^\s*(?:Test Files|Tests)\s+\d+ passed \(\d+\)", log, re.M)
    if len(counts) != 2 or log.count(" ✓ ") != len(automated) - 1:
        raise ValueError("The Vitest transcript does not match the reported tests.")
    evidence_lines = [line.strip().replace("✓", "PASS", 1).replace(" |frontend|", "")
                      for line in log.splitlines() if " ✓ " in line]
    transcript = "\n".join(["$ npm test -- --watch=false --reporters=verbose", *evidence_lines,
                             "", *(line.strip() for line in counts)])
    transcript = "\n".join(textwrap.fill(line, 116, subsequent_indent="    ")
                           for line in transcript.splitlines())
    story = [P("BrainAge Connect Front-End Testing Summary", "H1Blue"),
             P("Automated Testing (Angular CLI / Vitest)", "H2Blue"),
             table(automated, [40*mm, 55*mm, 79*mm]), Spacer(1, 8*mm),
             P("Test Report", "H2Blue"), Preformatted(transcript, styles["CodeSmall"]),
             PageBreak(), P("Custom Testing", "H2Blue"),
             P("Browser checks performed in Microsoft Edge on Windows. Service-level HTTP tests use Angular's mocked HTTP responses.", "BodySmall"),
             table(manual, [52*mm, 44*mm, 78*mm]), Spacer(1, 6*mm),
             figure(evidence / "cw2-login.png", 100*mm, 100*mm),
             P("Mobile login during the browser check.", "BodySmall"),
             PageBreak(), P("Test Report - Sample Registry", "H2Blue"),
             figure(evidence / "cw2-samples-error.png", 174*mm, 135*mm),
             P("The browser displays a recovery message after the simulated HTTP 503 response. Authenticated end-to-end execution against MongoDB is pending on this Windows host.", "BodySmall")]
    build_pdf(OUT / "02_CW2_Frontend_Testing_Summary.pdf", "CW2 Front-End Testing Summary", story)

def documentation_pdf(evidence):
    sections = [
        ["Feature", "User-facing behaviour", "Angular implementation"],
        ["Authentication", "Login, registration request, sign out, automatic redirect after an unauthorised response.", "LoginComponent, RegisterComponent, AuthService, authInterceptor and authGuard."],
        ["Sample registry", "Search by sample code, filter by modality and status, paginate, create, edit and delete.", "SampleListComponent, SampleFormComponent and SampleService."],
        ["Sample detail", "Review metadata, maintain notes and maintain supplied dMRI/fMRI analyses.", "SampleDetailComponent with nested SampleService operations."],
        ["Dashboard", "Show total records, status counts, sources and modality summaries.", "DashboardComponent and AnalyticsService.overview()."],
        ["Analytics", "Show cohort, maturity and paired-modality summaries. Method and model filters apply to maturity results. Cohort data can be exported as CSV.", "AnalyticsComponent and AnalyticsService."],
        ["Administration", "List users and activate or deactivate researcher accounts.", "AdminComponent, AdminService, adminGuard and CW1 PUT endpoint."],
        ["Responsive UI", "Navigation and panels remain usable at narrow browser widths.", "ShellComponent and shared SCSS media queries."],
    ]
    methods = [
        ["Service", "Methods documented", "Responsibilities"],
        ["ApiService", "params, get, getBlob, post, patch, put, delete", "Typed HTTP wrappers, query parameters and binary exports."],
        ["AuthService", "login, register, refreshProfile, logout, token, hasRole, clearSession", "Session persistence, current profile and role checks."],
        ["SampleService", "list, get, create, update, remove, notes, addNote, updateNote, removeNote, analyses, addAnalysis, updateAnalysis, removeAnalysis", "Sample and nested record CRUD."],
        ["AnalyticsService", "overview, cohorts, maturity, comparison, exportCsv", "Dashboard and descriptive research summaries."],
        ["AdminService", "users, updateUser, auditLogs", "Administrator account and audit-history access."],
    ]
    story = [P("BrainAge Connect Front-End Documentation", "H1Blue"),
             P("Documentation Coverage", "H2Blue"),
             figure(evidence / "cw2-coverage.png", 174*mm, 135*mm),
             P("The front-end source ZIP includes the complete navigable Compodoc site at documentation/index.html.", "BodySmall"),
             PageBreak(), P("Application Overview", "H2Blue"),
              P("BrainAge Connect is an authenticated Angular research workspace for reviewing neonatal brain-imaging sample metadata, supplied brain-age analyses and cohort summaries. The API remains responsible for visibility, ownership and administrator permissions.", "BodySmall"),
              table(sections, [30*mm, 68*mm, 76*mm]), Spacer(1, 9*mm),
              P("Service Reference", "H2Blue"), table(methods, [34*mm, 75*mm, 65*mm]), Spacer(1, 8*mm),
              P("Routes", "H2Blue"),
              P("/login and /register are public. /dashboard, /samples, /analytics and /admin are protected by the authenticated shell. The /admin route additionally uses adminGuard. Sample detail and edit routes are lazy-loaded from the shell.", "BodySmall"),
              P("Accessibility and error handling", "H2Blue"),
              P("Forms expose labels and required validation. Tables use headings. The sample registry distinguishes loading, empty results and request failures. The authentication interceptor clears the session and navigates to Login after an unauthorised response.", "BodySmall"),
              PageBreak(), P("Injectables / ApiService", "H2Blue"),
              figure(evidence / "cw2-api-service.png", 174*mm, 128*mm),
              P("Methods", "H2Blue"),
              table([["Method", "Parameters", "Returns"],
                     ["params", "values: object of filter names and values", "HttpParams with blank values omitted."],
                     ["get", "path and optional query parameters", "Observable of the decoded response."],
                     ["getBlob", "export path and optional query parameters", "Observable of the downloaded Blob."],
                     ["post, patch, put", "target path and JSON body", "Observable of the decoded response."],
                     ["delete", "target path", "Observable that completes after the API responds."]],
                    [34*mm, 75*mm, 65*mm])]
    build_pdf(OUT / "03_CW2_Application_Documentation.pdf", "CW2 Application Documentation", story)

def listing_pdf():
    frontend = ROOT / "frontend"
    files = ["angular.json", "package.json"] + sorted(
        path.relative_to(frontend).as_posix() for path in (frontend / "src").rglob("*")
        if path.is_file() and path.suffix in {".ts", ".html", ".scss"}
    )
    story = cover("Complete Front-End Code Listing", "Angular source files developed or modified for CW2")
    story.append(P("Source inventory", "H2Blue"))
    story.append(P("Angular source, test specifications and build configuration. Continued lines are indented below the original line number.", "BodySmall"))
    story.append(table([["File"]] + [[f] for f in files], [174*mm]))
    font_dir = Path("C:/Windows/Fonts")
    font = TTFont("Listing", str(font_dir / "consola.ttf"))
    symbols = TTFont("ListingSymbols", str(font_dir / "seguisym.ttf"))
    cjk = TTFont("ListingWide", str(font_dir / "msgothic.ttc"))
    for face in (font, symbols, cjk):
        pdfmetrics.registerFont(face)
    listing_style = ParagraphStyle("ListingCode", parent=styles["CodeSmall"], fontName="Listing")

    def glyph(char):
        if ord(char) in font.face.charWidths:
            return escape(char, quote=False)
        fallback = symbols if ord(char) in symbols.face.charWidths else cjk
        return f'<font name="{fallback.fontName}">{escape(char, quote=False)}</font>'
    for filename in files:
        path = ROOT / "frontend" / filename
        lines = path.read_text(encoding="utf-8").expandtabs(4).splitlines()
        source = []
        for number, line in enumerate(lines, 1):
            wrapped = textwrap.wrap(line, 111, replace_whitespace=False, drop_whitespace=False) or [""]
            source.extend(f"{number:>4}  {part}" if index == 0 else f"      {part}"
                          for index, part in enumerate(wrapped))
        for start in range(0, len(source), 82):
            heading = filename + (" (continued)" if start else "")
            story += [PageBreak(), P(heading, "H2Blue"),
                      XPreformatted("\n".join("".join(glyph(char) for char in line)
                                               for line in source[start:start + 82]), listing_style)]
    build_pdf(OUT / "04_CW2_Complete_Frontend_Code_Listing.pdf", "CW2 Front-End Code Listing", story)

def frontend_zip():
    target = OUT / "BrainAgeConnect_CW2_Frontend.zip"
    excluded = {"node_modules", "dist", ".angular", "coverage", ".git", ".DS_Store", "Thumbs.db"}
    with ZipFile(target, "w", ZIP_DEFLATED) as archive:
        for path in sorted((ROOT / "frontend").rglob("*")):
            if not path.is_file() or any(part in excluded for part in path.parts) or path.suffix == ".log":
                continue
            archive.write(path, path.relative_to(ROOT / "frontend"))
    return target

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--evidence", type=Path, required=True)
    evidence = parser.parse_args().evidence
    OUT.mkdir(parents=True, exist_ok=True)
    api_pdf()
    testing_pdf(evidence)
    documentation_pdf(evidence)
    listing_pdf()
    frontend_zip()
    print("Created CW2 deliverables in", OUT)

if __name__ == "__main__":
    main()
