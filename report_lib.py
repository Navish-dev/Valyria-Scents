# -*- coding: utf-8 -*-
"""Reusable DOCX building blocks that mirror the GLA project-report template."""
from docx import Document
from docx.shared import Pt, Inches, RGBColor, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_BREAK
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

NAVY = RGBColor(0x1A, 0x35, 0x57)
BLUE = RGBColor(0x2E, 0x6D, 0xA4)
BODY = RGBColor(0x1A, 0x1A, 0x1A)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GREY = RGBColor(0x59, 0x59, 0x59)
ROW_TINT = "EEF5FB"
TOC_TINT = "F2F7FC"
BORDER = "AFC6DE"
CODE_FILL = "F4F6F8"


def set_run_font(run, name="Times New Roman", size=12, color=BODY, bold=False, italic=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.bold = bold
    run.italic = italic
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rFonts.set(qn(attr), name)


def shade_paragraph(p, fill):
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    pPr.append(shd)


def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    tcPr.append(shd)


def cell_margins(cell, top=40, left=90, bottom=40, right=90):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        el = OxmlElement("w:" + side)
        el.set(qn("w:w"), str(val))
        el.set(qn("w:type"), "dxa")
        tcMar.append(el)
    tcPr.append(tcMar)


def table_borders(table, color=BORDER, sz=4):
    tblPr = table._tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement("w:" + edge)
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), str(sz))
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), color)
        borders.append(el)
    tblPr.append(borders)


def table_width(table, inches=5.77):
    tblPr = table._tbl.tblPr
    tblW = OxmlElement("w:tblW")
    tblW.set(qn("w:w"), str(int(inches * 1440)))
    tblW.set(qn("w:type"), "dxa")
    tblPr.append(tblW)
    layout = OxmlElement("w:tblLayout")
    layout.set(qn("w:type"), "fixed")
    tblPr.append(layout)


def row_props(row, header=False, cant_split=True):
    trPr = row._tr.get_or_add_trPr()
    if cant_split:
        el = OxmlElement("w:cantSplit")
        trPr.append(el)
    if header:
        el = OxmlElement("w:tblHeader")
        trPr.append(el)


def add_bottom_border(p, color="1A3557", sz=8, space=6):
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), str(sz))
    bottom.set(qn("w:space"), str(space))
    bottom.set(qn("w:color"), color)
    pBdr.append(bottom)
    pPr.append(pBdr)


def add_page_field(paragraph, size=12):
    run = paragraph.add_run()
    set_run_font(run, "Times New Roman", size, BODY)
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    txt = OxmlElement("w:t")
    txt.text = "1"
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(txt)
    run._r.append(fld_end)


def page_numbering(section, fmt="decimal", start=1):
    sectPr = section._sectPr
    pgNum = OxmlElement("w:pgNumType")
    pgNum.set(qn("w:fmt"), fmt)
    pgNum.set(qn("w:start"), str(start))
    sectPr.append(pgNum)


class ReportBuilder:
    def __init__(self, doc, pages=None):
        self.doc = doc
        self.pages = pages or {}

    # ---------- headings ----------
    def front_heading(self, text):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(18)
        pf.line_spacing = 1.0
        pf.keep_with_next = True
        r = p.add_run(text)
        set_run_font(r, "Arial", 15, NAVY, bold=True)
        add_bottom_border(p)
        return p

    def h1(self, text, page_break=False):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(10)
        pf.line_spacing = 1.0
        pf.keep_with_next = True
        if page_break:
            pf.page_break_before = True
        r = p.add_run(text)
        set_run_font(r, "Arial", 16, NAVY, bold=True)
        return p

    def h2(self, text):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(12)
        pf.space_after = Pt(4)
        pf.line_spacing = 1.0
        pf.keep_with_next = True
        r = p.add_run(text)
        set_run_font(r, "Arial", 13, BLUE, bold=True)
        return p

    def h3(self, text):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(8)
        pf.space_after = Pt(2)
        pf.line_spacing = 1.0
        pf.keep_with_next = True
        r = p.add_run(text)
        set_run_font(r, "Arial", 11, BODY, bold=True)
        return p

    # ---------- body ----------
    def p(self, parts, space_after=6, line=1.15, size=12, align=None, indent=None, keep_next=False):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(space_after)
        pf.line_spacing = line
        pf.keep_with_next = keep_next
        pf.widow_control = True
        if indent is not None:
            pf.left_indent = Inches(indent)
        if align == "center":
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        elif align == "justify":
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        self._runs(p, parts, size=size)
        return p

    def _runs(self, p, parts, size=12, font="Times New Roman", color=BODY):
        if isinstance(parts, str):
            parts = [(parts, "")]
        for text, style in parts:
            r = p.add_run(text)
            set_run_font(r, font, size, color,
                         bold=("b" in style), italic=("i" in style))

    def bullets(self, items, size=12):
        for item in items:
            p = self.doc.add_paragraph()
            pf = p.paragraph_format
            pf.space_before = Pt(0)
            pf.space_after = Pt(2)
            pf.line_spacing = 1.15
            pf.left_indent = Inches(0.5)
            pf.first_line_indent = Inches(-0.25)
            pf.tab_stops.add_tab_stop(Inches(0.5), WD_TAB_ALIGNMENT.LEFT)
            r = p.add_run("\u2022\t")
            set_run_font(r, "Times New Roman", size, BODY)
            self._runs(p, item, size=size)

    def numbers(self, items, size=12):
        for i, item in enumerate(items, 1):
            p = self.doc.add_paragraph()
            pf = p.paragraph_format
            pf.space_before = Pt(0)
            pf.space_after = Pt(2)
            pf.line_spacing = 1.15
            pf.left_indent = Inches(0.5)
            pf.first_line_indent = Inches(-0.25)
            pf.tab_stops.add_tab_stop(Inches(0.5), WD_TAB_ALIGNMENT.LEFT)
            r = p.add_run("%d.\t" % i)
            set_run_font(r, "Times New Roman", size, BODY)
            self._runs(p, item, size=size)

    # ---------- figures and tables ----------
    def figure(self, path, width, number, title):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(6)
        pf.space_after = Pt(2)
        pf.keep_with_next = True
        pf.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(path, width=Inches(width))
        cap = self.doc.add_paragraph()
        cpf = cap.paragraph_format
        cpf.space_before = Pt(0)
        cpf.space_after = Pt(12)
        cpf.line_spacing = 1.0
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r1 = cap.add_run("Figure %s:" % number)
        set_run_font(r1, "Times New Roman", 10, BODY, bold=True)
        r2 = cap.add_run(" " + title)
        set_run_font(r2, "Times New Roman", 10, BODY, italic=True)

    def table_caption(self, number, title):
        cap = self.doc.add_paragraph()
        cpf = cap.paragraph_format
        cpf.space_before = Pt(8)
        cpf.space_after = Pt(4)
        cpf.line_spacing = 1.0
        cpf.keep_with_next = True
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r1 = cap.add_run("Table %s:" % number)
        set_run_font(r1, "Times New Roman", 10, BODY, bold=True)
        r2 = cap.add_run(" " + title)
        set_run_font(r2, "Times New Roman", 10, BODY, italic=True)

    def table(self, headers, rows, widths, font_size=10):
        table = self.doc.add_table(rows=1, cols=len(headers))
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        table_width(table)
        table_borders(table)
        for i, w in enumerate(widths):
            table.columns[i].width = Inches(w)
        hdr = table.rows[0]
        row_props(hdr, header=True)
        for i, text in enumerate(headers):
            cell = hdr.cells[i]
            cell.width = Inches(widths[i])
            shade_cell(cell, "1A3557")
            cell_margins(cell)
            para = cell.paragraphs[0]
            para.paragraph_format.space_after = Pt(0)
            para.paragraph_format.line_spacing = 1.0
            r = para.add_run(text)
            set_run_font(r, "Arial", font_size, WHITE, bold=True)
        for ridx, row in enumerate(rows):
            tr = table.add_row()
            row_props(tr)
            for i, text in enumerate(row):
                cell = tr.cells[i]
                cell.width = Inches(widths[i])
                cell_margins(cell)
                if ridx % 2 == 1:
                    shade_cell(cell, ROW_TINT)
                para = cell.paragraphs[0]
                para.paragraph_format.space_after = Pt(0)
                para.paragraph_format.line_spacing = 1.0
                r = para.add_run(str(text))
                set_run_font(r, "Times New Roman", font_size, BODY)
        self.spacer(8)
        return table

    def code(self, lines):
        for i, line in enumerate(lines):
            p = self.doc.add_paragraph()
            pf = p.paragraph_format
            pf.space_before = Pt(4 if i == 0 else 0)
            pf.space_after = Pt(8 if i == len(lines) - 1 else 0)
            pf.line_spacing = 1.0
            pf.left_indent = Inches(0.12)
            pf.keep_together = True
            pf.keep_with_next = i < len(lines) - 1
            shade_paragraph(p, CODE_FILL)
            r = p.add_run(line if line else " ")
            set_run_font(r, "Consolas", 9, RGBColor(0x1F, 0x1F, 0x1F))

    def spacer(self, pts=6):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(pts)
        pf.line_spacing = 1.0
        r = p.add_run("")
        set_run_font(r, "Times New Roman", 2, BODY)

    def toc_line(self, label, page, main=False, indent=False, shade=False):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(0)
        pf.line_spacing = 1.5
        pf.tab_stops.add_tab_stop(Inches(5.77), WD_TAB_ALIGNMENT.RIGHT)
        if indent:
            pf.tab_stops.add_tab_stop(Inches(0.25), WD_TAB_ALIGNMENT.LEFT)
        if shade:
            shade_paragraph(p, TOC_TINT)
        prefix = "\t" if indent else ""
        r1 = p.add_run(prefix + label + "\t" + str(page))
        if main:
            set_run_font(r1, "Arial", 10, NAVY, bold=True)
        else:
            set_run_font(r1, "Times New Roman", 10, BODY)

    def ref_line(self, text):
        p = self.doc.add_paragraph()
        pf = p.paragraph_format
        pf.space_before = Pt(0)
        pf.space_after = Pt(4)
        pf.line_spacing = 1.15
        pf.left_indent = Inches(0.3)
        pf.first_line_indent = Inches(-0.3)
        self._runs(p, text, size=12)


def new_document():
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Inches(8.27)
    sec.page_height = Inches(11.69)
    sec.left_margin = Inches(1.25)
    sec.right_margin = Inches(1.25)
    sec.top_margin = Inches(1.0)
    sec.bottom_margin = Inches(1.0)
    sec.footer_distance = Inches(0.5)

    style = doc.styles["Normal"]
    style.font.name = "Times New Roman"
    style.font.size = Pt(12)
    style.font.color.rgb = BODY
    rPr = style.element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rFonts.set(qn(attr), "Times New Roman")
    pf = style.paragraph_format
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)
    pf.line_spacing = 1.15

    # Ask Word to refresh PAGE fields when the file is opened.
    settings = doc.settings.element
    update = OxmlElement("w:updateFields")
    update.set(qn("w:val"), "true")
    settings.append(update)
    return doc
