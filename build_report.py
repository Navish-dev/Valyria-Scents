# -*- coding: utf-8 -*-
"""Build the Valyria Scents project report as DOCX and PDF.

Two passes are used: the first PDF supplies the real page numbers for the
static table of contents, and the second pass writes those numbers back.
"""
import os
import re
import sys
import time

import pymupdf
from docx.enum.section import WD_SECTION
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

from report_lib import (new_document, ReportBuilder, add_page_field,
                        page_numbering)
from report_front import (build_cover, build_declaration,
                          build_acknowledgements, build_abstract,
                          build_toc, build_lof, build_lot, build_acronyms)
from report_ch1_3 import chapter1, chapter2, chapter3
from report_ch4_6 import chapter4, chapter5, chapter6, appendix, references

ROOT = r"D:\valyria-scents"
DOCX = os.path.join(ROOT, "VALYRIA_SCENTS_Final_Project_Report.docx")
PDF = os.path.join(ROOT, "VALYRIA_SCENTS_Final_Project_Report.pdf")
TMP_PDF = os.path.join(ROOT, "report_assets", "_pass1.pdf")


def setup_section(section):
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.left_margin = Inches(1.25)
    section.right_margin = Inches(1.25)
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.footer_distance = Inches(0.5)


def footer_with_page(section):
    footer = section.footer
    footer.is_linked_to_previous = False
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.0
    add_page_field(p, 12)


def build_docx(pages, out_path):
    doc = new_document()
    setup_section(doc.sections[0])
    # Cover has no visible page number.
    doc.sections[0].footer.is_linked_to_previous = False

    b = ReportBuilder(doc, pages)
    build_cover(doc)

    front = doc.add_section(WD_SECTION.NEW_PAGE)
    setup_section(front)
    footer_with_page(front)
    page_numbering(front, "lowerRoman", 1)

    build_declaration(doc, b)
    build_acknowledgements(doc, b)
    build_abstract(doc, b)
    build_toc(doc, b, pages)
    build_lof(doc, b, pages)
    build_lot(doc, b, pages)
    build_acronyms(doc, b)

    main = doc.add_section(WD_SECTION.NEW_PAGE)
    setup_section(main)
    footer_with_page(main)
    page_numbering(main, "decimal", 1)

    chapter1(b)
    chapter2(b)
    chapter3(b)
    chapter4(b)
    chapter5(b)
    chapter6(b)
    appendix(b)
    references(b)

    props = doc.core_properties
    props.title = "Valyria Scents: A Mood-Reactive Niche Fragrance E-Commerce Web Application"
    props.subject = "B.Tech Project Report"
    props.author = ""
    props.comments = "Project report"

    doc.save(out_path)
    return out_path


def export_pdf(docx_path, pdf_path):
    import pythoncom
    import win32com.client
    pythoncom.CoInitialize()
    app = win32com.client.DispatchEx("Word.Application")
    app.Visible = False
    app.DisplayAlerts = 0
    doc = None
    try:
        doc = app.Documents.Open(docx_path, ReadOnly=False, AddToRecentFiles=False)
        # Force field refresh so PAGE values are current.
        try:
            doc.Fields.Update()
        except Exception:
            pass
        try:
            doc.ExportAsFixedFormat(
                OutputFileName=pdf_path,
                ExportFormat=17,
                OpenAfterExport=False,
                OptimizeFor=0,
                Range=0,
                Item=0,
                IncludeDocProps=True,
                KeepIRM=True,
                CreateBookmarks=1,
                DocStructureTags=True,
                BitmapMissingFonts=True,
                UseISO19005_1=False,
            )
        except Exception:
            doc.SaveAs2(pdf_path, FileFormat=17)
    finally:
        if doc is not None:
            doc.Close(False)
        app.Quit()
    pythoncom.CoUninitialize()


def norm(text):
    return re.sub(r"\s+", " ", text).strip()


def measure(pdf_path):
    doc = pymupdf.open(pdf_path)
    texts = [norm(p.get_text()) for p in doc]
    total = len(texts)

    def find(needle, start=8):
        needle = norm(needle)
        for i in range(start, total):
            if needle in texts[i]:
                return str(i - 7)
        return None

    pages = {}
    chapters = [
        ("ch1", "CHAPTER 1: INTRODUCTION"),
        ("ch2", "CHAPTER 2: LITERATURE REVIEW"),
        ("ch3", "CHAPTER 3: SYSTEM ANALYSIS & DESIGN"),
        ("ch4", "CHAPTER 4: IMPLEMENTATION"),
        ("ch5", "CHAPTER 5: TESTING & RESULTS"),
        ("ch6", "CHAPTER 6: CONCLUSION & FUTURE SCOPE"),
        ("app", "APPENDIX (If Applicable)"),
        ("refs", "REFERENCES"),
    ]
    for key, needle in chapters:
        pages[key] = find(needle)

    sections = {
        "s11": "1.1 Background and Motivation",
        "s12": "1.2 Problem Statement",
        "s13": "1.3 Objectives",
        "s14": "1.4 Scope",
        "s15": "1.5 Organization of the Report",
        "s21": "2.1 Overview of Related Work",
        "s22": "2.2 Comparative Analysis",
        "s23": "2.3 Gap Analysis",
        "s31": "3.1 Requirement Analysis",
        "s32": "3.2 System Architecture",
        "s33": "3.3 Data Flow / Use Case Diagrams",
        "s34": "3.4 Database Design",
        "s35": "3.5 Technology Stack",
        "s41": "4.1 Module Description",
        "s42": "4.2 User Interface Design",
        "s43": "4.3 Key Algorithms / Code Snippets",
        "s51": "5.1 Testing Strategy",
        "s52": "5.2 Test Cases",
        "s53": "5.3 Results and Discussion",
        "s54": "5.4 Performance Evaluation",
        "s61": "6.1 Conclusion",
        "s62": "6.2 Limitations",
        "s63": "6.3 Future Scope",
    }
    for key, needle in sections.items():
        pages[key] = find(needle)

    figures = {
        "fig31": "Figure 3.1:", "fig32": "Figure 3.2:", "fig33": "Figure 3.3:",
        "fig34": "Figure 3.4:", "fig41": "Figure 4.1:", "fig42": "Figure 4.2:",
        "fig43": "Figure 4.3:", "fig44": "Figure 4.4:", "fig45": "Figure 4.5:",
        "fig46": "Figure 4.6:", "fig47": "Figure 4.7:", "fig48": "Figure 4.8:",
        "fig51": "Figure 5.1:",
    }
    for key, needle in figures.items():
        pages[key] = find(needle)

    tables = {
        "tab21": "Table 2.1:", "tab31": "Table 3.1:", "tab41": "Table 4.1:",
        "tab42": "Table 4.2:", "tab51": "Table 5.1:", "tab52": "Table 5.2:",
        "tab53": "Table 5.3:",
    }
    for key, needle in tables.items():
        pages[key] = find(needle)

    # Front matter positions, used only for a sanity check.
    front = {}
    for i, t in enumerate(texts[:8]):
        if i == 1:
            front["declaration"] = "i"
        elif i == 2:
            front["acknowledgements"] = "ii"
        elif i == 3:
            front["abstract"] = "iii"
        elif i == 4:
            front["toc"] = "iv"
        elif i == 5:
            front["lof"] = "v"
        elif i == 6:
            front["lot"] = "vi"
        elif i == 7:
            front["acronyms"] = "vii"

    return pages, total, front


def main():
    print("Pass 1: building DOCX and PDF with placeholder TOC ...")
    build_docx({}, DOCX)
    export_pdf(DOCX, TMP_PDF)
    pages1, total1, front1 = measure(TMP_PDF)
    print("Pass 1 pages:", total1)
    print("Pass 1 front matter:", front1)
    missing = [k for k, v in pages1.items() if not v]
    print("Missing keys:", missing)

    print("Pass 2: rebuilding with measured page numbers ...")
    build_docx(pages1, DOCX)
    export_pdf(DOCX, PDF)
    pages2, total2, front2 = measure(PDF)
    print("Final pages:", total2)
    print("Final front matter:", front2)

    # Verify that every measured location still matches the TOC value.
    drift = {k: (pages1.get(k), pages2.get(k)) for k in pages2
             if pages1.get(k) != pages2.get(k)}
    if drift:
        print("Page drift between passes:")
        for k, v in drift.items():
            print("  ", k, v)
    else:
        print("No page drift between passes.")

    print("TOC map:")
    for k in sorted(pages2, key=lambda x: (len(x), x)):
        print("  %-6s %s" % (k, pages2[k]))

    print("Wrote:", DOCX)
    print("Wrote:", PDF)
    return 0


if __name__ == "__main__":
    sys.exit(main())
