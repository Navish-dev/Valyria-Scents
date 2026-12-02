# -*- coding: utf-8 -*-
"""Cover page, front matter and TOC for the Valyria Scents report."""
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from report_lib import (ReportBuilder, set_run_font, add_bottom_border,
                        shade_cell, cell_margins, NAVY, BLUE, BODY, WHITE)

ASSETS = r"D:\valyria-scents\report_assets"

TOC_ROWS = [
    ("front", "Candidate's Declaration", "i"),
    ("front", "Acknowledgements", "ii"),
    ("front", "Abstract", "iii"),
    ("front", "List of Figures", "v"),
    ("front", "List of Tables", "vi"),
    ("front", "Acronyms & Abbreviations", "vii"),
    ("main", "CHAPTER 1: Introduction", "ch1"),
    ("sub", "1.1 Background and Motivation", "s11"),
    ("sub", "1.2 Problem Statement", "s12"),
    ("sub", "1.3 Objectives", "s13"),
    ("sub", "1.4 Scope", "s14"),
    ("sub", "1.5 Organization of the Report", "s15"),
    ("main", "CHAPTER 2: Literature Review", "ch2"),
    ("sub", "2.1 Overview of Related Work", "s21"),
    ("sub", "2.2 Comparative Analysis", "s22"),
    ("sub", "2.3 Gap Analysis", "s23"),
    ("main", "CHAPTER 3: System Analysis & Design", "ch3"),
    ("sub", "3.1 Requirement Analysis", "s31"),
    ("sub", "3.2 System Architecture", "s32"),
    ("sub", "3.3 Data Flow / Use Case Diagrams", "s33"),
    ("sub", "3.4 Database Design (ER Diagram)", "s34"),
    ("sub", "3.5 Technology Stack", "s35"),
    ("main", "CHAPTER 4: Implementation", "ch4"),
    ("sub", "4.1 Module Description", "s41"),
    ("sub", "4.2 User Interface Design", "s42"),
    ("sub", "4.3 Key Algorithms / Code Snippets", "s43"),
    ("main", "CHAPTER 5: Testing & Results", "ch5"),
    ("sub", "5.1 Testing Strategy", "s51"),
    ("sub", "5.2 Test Cases", "s52"),
    ("sub", "5.3 Results and Discussion", "s53"),
    ("sub", "5.4 Performance Evaluation", "s54"),
    ("main", "CHAPTER 6: Conclusion & Future Scope", "ch6"),
    ("sub", "6.1 Conclusion", "s61"),
    ("sub", "6.2 Limitations", "s62"),
    ("sub", "6.3 Future Scope", "s63"),
    ("main", "Appendix (if any)", "app"),
    ("main", "References", "refs"),
]

FIGURES = [
    ("3.1", "System architecture of Valyria Scents", "fig31"),
    ("3.2", "Use case diagram", "fig32"),
    ("3.3", "Level-1 data flow diagram", "fig33"),
    ("3.4", "Data model of the storefront entities", "fig34"),
    ("4.1", "Module map of the static site", "fig41"),
    ("4.2", "Home page: hero, house words and the mood window", "fig42"),
    ("4.3", "Home page in the Nocturne mood with the dark theme", "fig43"),
    ("4.4", "Shop page with the filter rail and smart search", "fig44"),
    ("4.5", "Product detail page with the SVG bottle and radar chart", "fig45"),
    ("4.6", "Scent Lab quiz in progress", "fig46"),
    ("4.7", "Three-step checkout with the Stripe CardElement mounted", "fig47"),
    ("4.8", "Home page at 390 px", "fig48"),
    ("5.1", "Page load timings (average of five cold loads)", "fig51"),
]

TABLES = [
    ("2.1", "Comparison of existing fragrance and beauty storefronts", "tab21"),
    ("3.1", "Technology stack and justification", "tab31"),
    ("4.1", "Module description", "tab41"),
    ("4.2", "Mapping of course topics to their implementation", "tab42"),
    ("5.1", "Functional test cases and results", "tab51"),
    ("5.2", "Coverage of the SRS functional modules", "tab52"),
    ("5.3", "Performance measurements", "tab53"),
]

ACRONYMS = [
    ("API", "Application Programming Interface"),
    ("ARIA", "Accessible Rich Internet Applications"),
    ("CDN", "Content Delivery Network"),
    ("CSS", "Cascading Style Sheets"),
    ("CTA", "Call To Action"),
    ("DFD", "Data Flow Diagram"),
    ("DOM", "Document Object Model"),
    ("ES6", "ECMAScript 2015 (6th Edition)"),
    ("FR", "Functional Requirement"),
    ("HTML", "HyperText Markup Language"),
    ("HTTP", "HyperText Transfer Protocol"),
    ("JSON", "JavaScript Object Notation"),
    ("NFR", "Non-Functional Requirement"),
    ("OOP", "Object-Oriented Programming"),
    ("PNG", "Portable Network Graphics"),
    ("SRS", "Software Requirements Specification"),
    ("SVG", "Scalable Vector Graphics"),
    ("UI / UX", "User Interface / User Experience"),
    ("UML", "Unified Modelling Language"),
    ("UPI", "Unified Payments Interface"),
    ("URL", "Uniform Resource Locator"),
    ("WCAG", "Web Content Accessibility Guidelines"),
    ("XSS", "Cross-Site Scripting"),
]


def _line(doc, text, size, font, color, bold=False, italic=False,
          before=0, after=0, align="center", line=1.0):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line
    if align == "center":
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    set_run_font(r, font, size, color, bold=bold, italic=italic)
    return p


def _rule(doc, color="1A3557", sz=8, before=12, after=0):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = 1.0
    r = p.add_run("")
    set_run_font(r, "Times New Roman", 2, BODY)
    add_bottom_border(p, color=color, sz=sz, space=1)
    return p


def build_cover(doc):
    _line(doc, "GLA UNIVERSITY, GREATER NOIDA", 20, "Arial", NAVY, bold=True,
          before=0, after=2)
    _line(doc, "Greater Noida \u2013 201310, Uttar Pradesh, India", 10, "Arial",
          BODY, before=0, after=4)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(ASSETS + r"\gla_logo.png", width=Inches(1.10))

    _rule(doc, "1A3557", 8, before=14, after=0)
    _line(doc, "VALYRIA SCENTS: A MOOD-REACTIVE NICHE", 17, "Arial", NAVY,
          bold=True, before=8, after=0)
    _line(doc, "FRAGRANCE E-COMMERCE WEB APPLICATION", 17, "Arial", NAVY,
          bold=True, before=0, after=0)
    _rule(doc, "2E6DA4", 12, before=10, after=0)

    _line(doc, "A PROJECT REPORT", 14, "Arial", NAVY, bold=True,
          before=42, after=2)
    _line(doc, "Submitted in partial fulfilment of the requirements for the award of the degree of",
          10.6, "Arial", BODY, italic=True, before=0, after=2)
    _line(doc, "BACHELOR OF TECHNOLOGY", 14, "Arial", NAVY, bold=True,
          before=6, after=2)
    _line(doc, "in", 11, "Arial", BODY, italic=True, before=2, after=2)
    _line(doc, "COMPUTER SCIENCE & ENGINEERING", 12, "Arial", NAVY, bold=True,
          before=2, after=0)

    _line(doc, "Submitted By", 11, "Arial", BODY, before=40, after=2)
    _line(doc, "____________________________", 13, "Arial", BODY, bold=True,
          before=0, after=2)
    _line(doc, "Roll No.: ________________   |   Section: ______", 10.6,
          "Arial", BODY, before=0, after=0)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(46)
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run("Under the Supervision of")
    set_run_font(r, "Arial", 10.6, BODY, italic=True)
    _line(doc, "____________________________", 12, "Arial", BODY, bold=True,
          before=2, after=2, align="left")
    _line(doc, "Assistant Professor, Department of Computer Science & Engineering",
          10.6, "Arial", BODY, before=0, after=0, align="left")
    _line(doc, "GLA University, Greater Noida", 10.6, "Arial", BODY,
          before=0, after=0, align="left")

    _rule(doc, "1A3557", 8, before=26, after=2)
    _line(doc, "DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING", 10.6, "Arial",
          NAVY, bold=True, before=0, after=2, align="left")
    _line(doc, "GLA UNIVERSITY, GREATER NOIDA \u2013 201310", 10, "Arial", NAVY,
          bold=True, before=0, after=2, align="left")
    _line(doc, "DECEMBER, 2026", 10, "Arial", BODY, before=0, after=0,
          align="left")


def _signature_cell(cell, label, width_note=True):
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("________________________")
    set_run_font(r, "Times New Roman", 11, BODY)

    p2 = cell.add_paragraph()
    p2.paragraph_format.space_before = Pt(0)
    p2.paragraph_format.space_after = Pt(0)
    r = p2.add_run(label)
    set_run_font(r, "Times New Roman", 10.5, BODY, bold=True)

    p3 = cell.add_paragraph()
    p3.paragraph_format.space_before = Pt(0)
    p3.paragraph_format.space_after = Pt(0)
    r = p3.add_run("Name: _________________")
    set_run_font(r, "Times New Roman", 10.5, BODY)

    p4 = cell.add_paragraph()
    p4.paragraph_format.space_before = Pt(0)
    p4.paragraph_format.space_after = Pt(0)
    r = p4.add_run("Date:  _________________")
    set_run_font(r, "Times New Roman", 10.5, BODY)


def _borderless_table(doc, cols, widths):
    table = doc.add_table(rows=1, cols=cols)
    table.autofit = False
    for i, w in enumerate(widths):
        table.columns[i].width = Inches(w)
    for cell, w in zip(table.rows[0].cells, widths):
        cell.width = Inches(w)
        cell_margins(cell, top=0, left=0, bottom=0, right=120)
    return table


def build_declaration(doc, b):
    b.front_heading("CANDIDATE'S DECLARATION")
    b.p([("I hereby certify that the work presented in this project report entitled ", ""),
         ('"VALYRIA SCENTS: A MOOD-REACTIVE NICHE FRAGRANCE E-COMMERCE WEB APPLICATION"', "b"),
         (" submitted in partial fulfilment of the requirements for the award of the degree of Bachelor of Technology in Computer Science & Engineering, at the Department of Computer Science & Engineering, GLA University, Greater Noida, is an authentic record of my own work carried out from July, 2026 to December, 2026 under the supervision of ________________________, Assistant Professor, Department of Computer Science & Engineering.", "")],
        space_after=14, line=1.5)
    b.p("The matter presented in this report has not been submitted by me for the award of any other degree from this or any other institution.",
        space_after=26, line=1.5)

    t = _borderless_table(doc, 2, [3.0, 2.77])
    _signature_cell(t.rows[0].cells[0], "Signature of Student")
    _signature_cell(t.rows[0].cells[1], "Signature of Guide/Supervisor")

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run("")
    set_run_font(r, "Times New Roman", 2, BODY)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    top = OxmlElement("w:top")
    top.set(qn("w:val"), "single")
    top.set(qn("w:sz"), "6")
    top.set(qn("w:space"), "1")
    top.set(qn("w:color"), "1A3557")
    pBdr.append(top)
    pPr.append(pBdr)

    b.p("This is to certify that the above statement made by the candidate is correct to the best of my knowledge.",
        space_after=56, line=1.5)

    t2 = _borderless_table(doc, 3, [1.95, 1.95, 1.87])
    _signature_cell(t2.rows[0].cells[0], "Signature of Co-ordinator")
    _signature_cell(t2.rows[0].cells[1], "External Examiner")
    _signature_cell(t2.rows[0].cells[2], "Head of School")


def build_acknowledgements(doc, b):
    h = b.front_heading("ACKNOWLEDGEMENTS")
    h.paragraph_format.page_break_before = True
    b.p([("I would like to express my sincere gratitude to my project guide, ", ""),
         ("________________________", "b"),
         (", for the continuous guidance throughout the Frontend Development course. The lessons on HTML, CSS, JavaScript, object-oriented JavaScript, asynchronous programming and the Document Object Model, together with the class examples, gave me the foundation on which every part of Valyria Scents was built. The clear project timeline, from synopsis and SRS to static UI, dynamic JavaScript and finally the interactive storefront, helped me plan and complete the work step by step.", "")],
        space_after=10, line=1.5)
    b.p("I am thankful to the Department of Computer Science & Engineering, GLA University, Greater Noida, for providing the laboratory facilities and academic environment needed for this project.",
        space_after=10, line=1.5)
    b.p("Finally, I am grateful to my family for their constant support and encouragement during the semester.",
        space_after=36, line=1.5)
    b.p("____________________________", space_after=2, line=1.0)
    b.p("Roll No.: ________________   |   Section: ______", space_after=0, line=1.0)


def build_abstract(doc, b):
    h = b.front_heading("ABSTRACT")
    h.paragraph_format.page_break_before = True
    paras = [
        "Fragrance is one of the hardest categories to sell on a screen. A bottle can be photographed, but the product itself is invisible: it is a smell, and the decision depends on memory, mood and context. Most niche houses therefore rely on either a large marketplace listing or a minimal template that says little about how a scent is meant to be worn. This project presents Valyria Scents, a fully static, mood-reactive storefront for a fictional niche perfume house based in Bengaluru.",
        "The site is built with semantic HTML5, vanilla CSS3 and ES5 JavaScript, with no framework, build step or backend. Eight fragrances are defined in a single data file. Four mood worlds \u2014 Sunlit, Petrichor, Nocturne and Slow \u2014 re-skin the entire interface through CSS custom properties, and a small Game of Thrones-inspired house identity (a flame mark and the line \u201cFire and fragrance\u201d) gives the brand a narrative without changing the neo-brutalist layout. Customers can browse and filter the catalogue, ask for a scent in natural language, open a product with an SVG bottle and radar chart, take a Scent DNA quiz, use a guided dry-down timer, build a recipe, and complete a three-step checkout with UPI, Stripe test-mode card payment or cash on delivery. Cart, wishlist, mood, quiz and order are persisted in localStorage.",
        "Fourteen scripted browser tests passed. Across five cold loads, first contentful paint averaged 418\u2013712 ms on the content pages and 982 ms on checkout, where Stripe.js is loaded; every page met the three-second target. The heaviest content page transferred about 300 kB. The result is a storefront that behaves like a small application while remaining a folder of static files that can be hosted anywhere.",
    ]
    for text in paras:
        b.p(text, space_after=10, line=1.5)
    b.p([("Keywords: ", "b"),
         ("E-commerce, Fragrance, Mood, Neo-brutalism, Vanilla JavaScript, Stripe, Responsive Web Design", "")],
        space_after=0, line=1.5)


def build_toc(doc, b, pages):
    h = b.front_heading("TABLE OF CONTENTS")
    h.paragraph_format.page_break_before = True
    for idx, (kind, label, key) in enumerate(TOC_ROWS):
        page = key if kind == "front" else pages.get(key, "0")
        b.toc_line(label, page, main=(kind == "main"),
                   indent=(kind == "sub"), shade=(idx % 2 == 1))


def build_lof(doc, b, pages):
    h = b.front_heading("LIST OF FIGURES")
    h.paragraph_format.page_break_before = True
    for idx, (num, title, key) in enumerate(FIGURES):
        b.toc_line("Figure %s \u2013 %s" % (num, title), pages.get(key, "0"),
                   main=False, indent=False, shade=(idx % 2 == 1))


def build_lot(doc, b, pages):
    h = b.front_heading("LIST OF TABLES")
    h.paragraph_format.page_break_before = True
    for idx, (num, title, key) in enumerate(TABLES):
        b.toc_line("Table %s \u2013 %s" % (num, title), pages.get(key, "0"),
                   main=False, indent=False, shade=(idx % 2 == 1))


def build_acronyms(doc, b):
    h = b.front_heading("ACRONYMS & ABBREVIATIONS")
    h.paragraph_format.page_break_before = True

    table = doc.add_table(rows=1, cols=2)
    table.autofit = False
    from report_lib import table_width, table_borders, row_props
    table_width(table)
    table_borders(table)
    widths = [1.55, 4.22]
    for i, w in enumerate(widths):
        table.columns[i].width = Inches(w)
    hdr = table.rows[0]
    row_props(hdr, header=True)
    for i, text in enumerate(["Acronym", "Full Form"]):
        cell = hdr.cells[i]
        cell.width = Inches(widths[i])
        shade_cell(cell, "1A3557")
        cell_margins(cell)
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(text)
        set_run_font(r, "Arial", 10, WHITE, bold=True)
    for acronym, full in ACRONYMS:
        tr = table.add_row()
        row_props(tr)
        for i, text in enumerate([acronym, full]):
            cell = tr.cells[i]
            cell.width = Inches(widths[i])
            cell_margins(cell)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.0
            r = p.add_run(text)
            set_run_font(r, "Arial" if i == 0 else "Times New Roman", 10, BODY)
