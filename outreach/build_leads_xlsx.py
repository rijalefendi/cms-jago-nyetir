"""Build and verify the multi-sheet AturSetir cold-outreach Excel workbook (.xlsx)
using only the Python standard library (zero external packages required).
"""

from __future__ import annotations

import json
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

INVALID_XML_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def clean_text(value: object) -> str:
    if value is None:
        return ""
    return INVALID_XML_RE.sub("", str(value))


def col_letter(col_idx: int) -> str:
    """1-indexed column number to Excel column letters (1 -> A, 27 -> AA)."""
    out = []
    n = col_idx
    while n > 0:
        n, rem = divmod(n - 1, 26)
        out.append(chr(65 + rem))
    return "".join(reversed(out))


def build_styles_xml() -> str:
    # Style indexes (cellXfs):
    # 0: Default body (wrapped, top-aligned)
    # 1: Header (bold white on #212121 charcoal)
    # 2: Tier A (bold #177245 on #E5F3E9 soft green)
    # 3: Tier B (bold #946200 on #FFF3BE soft yellow)
    # 4: Tier C (bold #4C4D4D on #F0F0EE soft gray)
    # 5: Hyperlink (blue underlined, wrapped)
    # 6: Section title / label bold on #F7F6F3
    # 7: Centered number / short cell
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="7">
    <font><sz val="10"/><color rgb="FF212121"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF177245"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF946200"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF4C4D4D"/><name val="Calibri"/></font>
    <font><u/><sz val="10"/><color rgb="FF1155CC"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF212121"/><name val="Calibri"/></font>
  </fonts>
  <fills count="7">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF212121"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE5F3E9"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF3BE"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF0F0EE"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF7F6F3"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE7E2D8"/></left>
      <right style="thin"><color rgb="FFE7E2D8"/></right>
      <top style="thin"><color rgb="FFE7E2D8"/></top>
      <bottom style="thin"><color rgb="FFE7E2D8"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="8">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1">
      <alignment vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1">
      <alignment horizontal="left" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1">
      <alignment horizontal="center" vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1">
      <alignment horizontal="center" vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1">
      <alignment horizontal="center" vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyFont="1" applyAlignment="1" applyBorder="1">
      <alignment vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="6" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyBorder="1">
      <alignment vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1">
      <alignment horizontal="center" vertical="top" wrapText="1"/>
    </xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>
"""


def build_sheet_xml(
    rows: list[list[dict]],
    col_widths: list[float],
    *,
    freeze_header: bool = True,
    autofilter: bool = False,
    tab_selected: bool = False,
) -> tuple[str, str | None]:
    """Return (sheet_xml, rels_xml_or_none).
    Each cell dict: {"v": value, "s": style_idx, "t": "n"|"s" (optional), "url": optional_url}
    """
    hyperlinks: list[tuple[str, str, str]] = []  # (cell_ref, rId, url)
    rel_counter = 1

    cols_xml = "".join(
        f'<col min="{i}" max="{i}" width="{w:.1f}" customWidth="1"/>'
        for i, w in enumerate(col_widths, start=1)
    )

    row_chunks: list[str] = []
    for r_idx, row in enumerate(rows, start=1):
        height_attr = ' ht="28" customHeight="1"' if r_idx == 1 else ""
        cells_xml: list[str] = []
        for c_idx, cell in enumerate(row, start=1):
            ref = f"{col_letter(c_idx)}{r_idx}"
            style = cell.get("s", 0)
            val = cell.get("v", "")
            url = cell.get("url")
            if url:
                rid = f"rId{rel_counter}"
                rel_counter += 1
                hyperlinks.append((ref, rid, url))
            if cell.get("t") == "n" and isinstance(val, (int, float)):
                cells_xml.append(f'<c r="{ref}" s="{style}"><v>{val}</v></c>')
            else:
                text = escape(clean_text(val))
                cells_xml.append(
                    f'<c r="{ref}" s="{style}" t="inlineStr"><is><t xml:space="preserve">{text}</t></is></c>'
                )
        row_chunks.append(f'<row r="{r_idx}"{height_attr}>{"".join(cells_xml)}</row>')

    view_attrs = ' tabSelected="1"' if tab_selected else ""
    pane_xml = (
        '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'
        if freeze_header
        else ""
    )
    sheet_views = f'<sheetViews><sheetView{view_attrs} workbookViewId="0">{pane_xml}</sheetView></sheetViews>'

    autofilter_xml = ""
    if autofilter and rows:
        last_col = col_letter(len(rows[0]))
        last_row = len(rows)
        autofilter_xml = f'<autoFilter ref="A1:{last_col}{last_row}"/>'

    hyperlinks_xml = ""
    rels_xml = None
    if hyperlinks:
        hl_items = "".join(
            f'<hyperlink ref="{ref}" r:id="{rid}"/>' for ref, rid, _ in hyperlinks
        )
        hyperlinks_xml = f"<hyperlinks>{hl_items}</hyperlinks>"
        rel_items = "".join(
            f'<Relationship Id="{rid}" '
            'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" '
            f'Target="{escape(clean_text(url))}" TargetMode="External"/>'
            for _, rid, url in hyperlinks
        )
        rels_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f"{rel_items}</Relationships>"
        )

    sheet_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        f"{sheet_views}"
        '<sheetFormatPr defaultRowHeight="20"/>'
        f"<cols>{cols_xml}</cols>"
        f"<sheetData>{''.join(row_chunks)}</sheetData>"
        f"{autofilter_xml}"
        f"{hyperlinks_xml}"
        "</worksheet>"
    )
    return sheet_xml, rels_xml


def write_workbook(data: dict, output_path: Path) -> None:
    leads = data["leads"]
    templates = data["templates"]
    summary_rows = data["summary"]

    # Sheet 1: Leads
    lead_headers = [
        "No",
        "Nama Bisnis",
        "Kota / Area",
        "Zona Waktu",
        "Tier ICP",
        "Alasan / Sinyal Kebutuhan",
        "Rating & Review",
        "Alamat Singkat",
        "Nomor Telepon / WA",
        "Link Google Maps",
        "Link Website / Linktree",
        "Link Instagram",
        "Kanal Outreach Disarankan",
        "Draf Pesan Pembuka (Personal)",
        "Status Outreach",
        "Catatan Follow-up",
    ]
    sheet1_rows: list[list[dict]] = [[{"v": h, "s": 1} for h in lead_headers]]
    tier_style_map = {"A": 2, "B": 3, "C": 4}

    for idx, lead in enumerate(leads, start=1):
        tier = lead["tier"]
        maps_url = lead.get("maps_url", "").strip()
        web_url = lead.get("website", "").strip()
        ig_url = lead.get("instagram", "").strip()

        sheet1_rows.append(
            [
                {"v": idx, "s": 7, "t": "n"},
                {"v": lead["name"], "s": 6},
                {"v": lead["area"], "s": 0},
                {"v": lead.get("timezone", "WITA"), "s": 7},
                {"v": f"Tier {tier}", "s": tier_style_map.get(tier, 4)},
                {"v": lead["signals"], "s": 0},
                {"v": lead["rating_summary"], "s": 7},
                {"v": lead["address"], "s": 0},
                {"v": lead.get("phone") or "-", "s": 0},
                {"v": "Buka Google Maps", "s": 5, "url": maps_url}
                if maps_url.startswith(("http://", "https://"))
                else {"v": "-", "s": 0},
                {"v": web_url, "s": 5, "url": web_url}
                if web_url.startswith(("http://", "https://"))
                else {"v": "-", "s": 0},
                {"v": ig_url, "s": 5, "url": ig_url}
                if ig_url.startswith(("http://", "https://"))
                else {"v": "Belum terverifikasi", "s": 0},
                {"v": lead["channel"], "s": 7},
                {"v": lead["opener"], "s": 0},
                {"v": "Belum dihubungi", "s": 7},
                {"v": lead.get("notes", ""), "s": 0},
            ]
        )

    sheet1_widths = [5, 28, 22, 12, 10, 44, 16, 36, 19, 20, 32, 34, 18, 56, 18, 30]
    s1_xml, s1_rels = build_sheet_xml(
        sheet1_rows, sheet1_widths, freeze_header=True, autofilter=True, tab_selected=True
    )

    # Sheet 2: Template Pesan
    t_headers = ["Skenario / Angle", "Kanal", "Kapan Dipakai", "Template Pesan Siap Pakai", "Tips Eksekusi"]
    sheet2_rows: list[list[dict]] = [[{"v": h, "s": 1} for h in t_headers]]
    for item in templates:
        sheet2_rows.append(
            [
                {"v": item["scenario"], "s": 6},
                {"v": item["channel"], "s": 7},
                {"v": item["when"], "s": 0},
                {"v": item["message"], "s": 0},
                {"v": item["tips"], "s": 0},
            ]
        )
    s2_xml, _ = build_sheet_xml(sheet2_rows, [26, 16, 28, 68, 38], freeze_header=True)

    # Sheet 3: Ringkasan & Filter ICP
    s_headers = ["Kategori", "Detail / Kriteria", "Jumlah / Keterangan"]
    sheet3_rows: list[list[dict]] = [[{"v": h, "s": 1} for h in s_headers]]
    for row in summary_rows:
        sheet3_rows.append(
            [
                {"v": row["category"], "s": 6},
                {"v": row["detail"], "s": 0},
                {"v": row["value"], "s": 0},
            ]
        )
    s3_xml, _ = build_sheet_xml(sheet3_rows, [26, 56, 40], freeze_header=True)

    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>
"""

    root_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>
"""

    workbook_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Leads" sheetId="1" r:id="rId1"/>
    <sheet name="Template Pesan" sheetId="2" r:id="rId2"/>
    <sheet name="Ringkasan &amp; Filter ICP" sheetId="3" r:id="rId3"/>
  </sheets>
</workbook>
"""

    wb_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
"""

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("xl/workbook.xml", workbook_xml)
        zf.writestr("xl/_rels/workbook.xml.rels", wb_rels)
        zf.writestr("xl/styles.xml", build_styles_xml())
        zf.writestr("xl/worksheets/sheet1.xml", s1_xml)
        if s1_rels:
            zf.writestr("xl/worksheets/_rels/sheet1.xml.rels", s1_rels)
        zf.writestr("xl/worksheets/sheet2.xml", s2_xml)
        zf.writestr("xl/worksheets/sheet3.xml", s3_xml)


def verify_workbook(data: dict, output_path: Path) -> None:
    leads = data["leads"]
    assert len(leads) >= 20, f"Expected at least 20 leads, got {len(leads)}"

    seen_names: set[str] = set()
    seen_maps: set[str] = set()
    for i, lead in enumerate(leads, start=1):
        name_key = lead["name"].strip().lower()
        assert name_key, f"Lead #{i} missing name"
        assert name_key not in seen_names, f"Duplicate business name: {lead['name']}"
        seen_names.add(name_key)

        maps_url = lead["maps_url"].strip()
        assert maps_url.startswith("https://www.google.com/maps/"), f"Invalid maps URL on #{i}: {maps_url}"
        assert maps_url not in seen_maps, f"Duplicate maps URL on #{i}"
        seen_maps.add(maps_url)

        for field in ("website", "instagram"):
            val = lead.get(field, "").strip()
            if val:
                assert val.startswith(("http://", "https://")), f"Invalid {field} URL on #{i}: {val}"

        assert lead["tier"] in ("A", "B", "C"), f"Invalid tier on #{i}"
        assert lead.get("timezone") in ("WITA", "WIB"), f"Invalid timezone on #{i}: {lead.get('timezone')}"
        assert lead["opener"].strip(), f"Missing opener on #{i}"

    with zipfile.ZipFile(output_path, "r") as zf:
        names = set(zf.namelist())
        expected = {
            "[Content_Types].xml",
            "_rels/.rels",
            "xl/workbook.xml",
            "xl/_rels/workbook.xml.rels",
            "xl/styles.xml",
            "xl/worksheets/sheet1.xml",
            "xl/worksheets/_rels/sheet1.xml.rels",
            "xl/worksheets/sheet2.xml",
            "xl/worksheets/sheet3.xml",
        }
        missing = expected - names
        assert not missing, f"Missing OOXML parts: {missing}"
        for part in names:
            if part.endswith(".xml") or part.endswith(".rels"):
                ET.fromstring(zf.read(part))

        s1_root = ET.fromstring(zf.read("xl/worksheets/sheet1.xml"))
        ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
        row_elems = s1_root.findall(".//m:sheetData/m:row", ns)
        assert len(row_elems) == len(leads) + 1, (
            f"Sheet1 row count mismatch: expected {len(leads) + 1}, got {len(row_elems)}"
        )

    tier_counts = {t: sum(1 for l in leads if l["tier"] == t) for t in ("A", "B", "C")}
    ig_count = sum(1 for l in leads if l.get("instagram", "").strip())
    web_count = sum(1 for l in leads if l.get("website", "").strip())
    print(
        f"VERIFIED OK: {output_path} | Leads={len(leads)} "
        f"(Tier A={tier_counts['A']}, B={tier_counts['B']}, C={tier_counts['C']}) | "
        f"Website={web_count}, Verified IG={ig_count}"
    )


def main() -> None:
    if len(sys.argv) != 3:
        print("Usage: python build_leads_xlsx.py <input.json> <output.xlsx>", file=sys.stderr)
        sys.exit(2)
    input_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    data = json.loads(input_path.read_text(encoding="utf-8"))
    write_workbook(data, output_path)
    verify_workbook(data, output_path)


if __name__ == "__main__":
    main()
