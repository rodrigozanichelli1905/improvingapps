// DOCX Generator for SOW documents
// Uses docx.js to create a properly formatted Word document

import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  convertInchesToTwip,
} from "docx";
import {
  SOWData,
  calculateResourceFee,
  calculateTotalFees,
  calculateTotalHours,
  formatCurrency,
  SCOPE_LABELS,
} from "./sowTypes";

// Colors
const NAVY = "1B3A6B";
const TEAL = "00B0C8";
const WHITE = "FFFFFF";
const LIGHT_GRAY = "F0F4F8";
const MID_GRAY = "6A6D70";
const DARK = "32363A";

// ── Helpers ──────────────────────────────────────────────────────────────────

function navyHeading(text: string, sizePt = 14): Paragraph {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({ text, bold: true, color: NAVY, size: sizePt * 2, font: "Aptos" }),
    ],
  });
}

function tealLabel(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 160, after: 60 },
    children: [new TextRun({ text, bold: true, color: TEAL, size: 22, font: "Aptos" })],
  });
}

function bodyPara(text: string, opts?: { indent?: boolean }): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 100 },
    indent: opts?.indent ? { left: convertInchesToTwip(0.25) } : undefined,
    children: [new TextRun({ text, size: 22, font: "Aptos", color: DARK })],
  });
}

function dashItem(text: string, boldTitle?: string): Paragraph {
  const children: TextRun[] = [];
  if (boldTitle) {
    children.push(new TextRun({ text: boldTitle, bold: true, size: 22, font: "Aptos", color: DARK }));
    if (text) children.push(new TextRun({ text: ` - ${text}`, size: 22, font: "Aptos", color: DARK }));
  } else {
    children.push(new TextRun({ text, size: 22, font: "Aptos", color: DARK }));
  }
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 80 },
    indent: { left: convertInchesToTwip(0.25) },
    bullet: { level: 0 },
    children,
  });
}

function bulletItem(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 80 },
    indent: { left: convertInchesToTwip(0.25) },
    bullet: { level: 0 },
    children: [new TextRun({ text, size: 22, font: "Aptos", color: DARK })],
  });
}

function sectionHeading(num: string, title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 280, after: 120 },
    children: [
      new TextRun({ text: `${num}.  `, bold: true, color: NAVY, size: 28, font: "Aptos" }),
      new TextRun({ text: title, bold: true, color: NAVY, size: 28, font: "Aptos" }),
    ],
  });
}

function subSectionHeading(num: string, title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 200, after: 100 },
    children: [
      new TextRun({ text: `${num}  `, bold: true, color: NAVY, size: 24, font: "Aptos" }),
      new TextRun({ text: title, bold: true, color: NAVY, size: 24, font: "Aptos" }),
    ],
  });
}

function navyHeaderCell(text: string, widthPct?: number): TableCell {
  return new TableCell({
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: { type: ShadingType.SOLID, color: NAVY, fill: NAVY },
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, color: WHITE, size: 20, font: "Aptos" })],
      }),
    ],
  });
}

function tableCell(text: string, bold = false, center = false, widthPct?: number): TableCell {
  return new TableCell({
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    children: [
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [new TextRun({ text, bold, size: 20, font: "Aptos", color: DARK })],
      }),
    ],
  });
}

function pageBreak(): Paragraph {
  return new Paragraph({ children: [new PageBreak()] });
}

function spacer(before = 100): Paragraph {
  return new Paragraph({ spacing: { before } });
}

// Fetch logo bytes
async function fetchLogoBytes(): Promise<Uint8Array | null> {
  return null; // Logo rendered as text in DOCX header
}

// ── Main export function ──────────────────────────────────────────────────────

export async function generateSOWDocx(data: SOWData): Promise<Blob> {
  const clientName = data.clientName || "[Client Name]";
  const projectName = data.projectName || "[Project Name]";
  const consultantName = data.consultantName || "IMPROVING TORONTO INC.";
  const consultantShort = consultantName.split(" ")[0] || "Improving";
  const totalHours = calculateTotalHours(data.resources);
  const totalFees = calculateTotalFees(data.resources);

  const logoData = await fetchLogoBytes();

  // ── Header (logo on every page) ──
  const headerParas: Paragraph[] = [];
  if (logoData) {
    headerParas.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new ImageRun({ data: logoData, transformation: { width: 120, height: 40 }, type: "png" }),
        ],
      })
    );
  } else {
    headerParas.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: "improving", bold: true, color: NAVY, size: 28, font: "Aptos" })],
      })
    );
  }

  // ── Footer (website on every page) ──
  const footerPara = new Paragraph({
    alignment: AlignmentType.RIGHT,
    border: { top: { style: BorderStyle.SINGLE, size: 6, color: TEAL } },
    spacing: { before: 60 },
    children: [new TextRun({ text: "www.improving.com", size: 18, color: MID_GRAY, font: "Aptos" })],
  });

  // ── All document children ──
  const children: any[] = [];

  // Cover page
  children.push(spacer(2000));
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [new TextRun({ text: "Statement of Work", bold: true, size: 52, color: DARK, font: "Aptos" })],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: projectName, bold: true, size: 40, color: DARK, font: "Aptos" })],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: clientName, bold: true, size: 36, color: NAVY, font: "Aptos" })],
    })
  );
  if (data.sowVersion) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: `Version ${data.sowVersion}${data.sowEffectiveDate ? ` - ${data.sowEffectiveDate}` : ""}`,
            size: 20, color: MID_GRAY, font: "Aptos",
          }),
        ],
      })
    );
  }
  if (data.crmId) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [
          new TextRun({ text: "CRM ID: ", bold: true, size: 20, color: MID_GRAY, font: "Aptos" }),
          new TextRun({ text: data.crmId, bold: true, size: 20, color: NAVY, font: "Aptos" }),
        ],
      })
    );
  }
  children.push(pageBreak());

  // Revision history
  const hasRevisions = data.revisionHistory.some((r) => r.version || r.date || r.author || r.description);
  if (hasRevisions) {
    children.push(navyHeading("Document Revision History", 14));
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              navyHeaderCell("Version", 12),
              navyHeaderCell("Date", 18),
              navyHeaderCell("Author", 25),
              navyHeaderCell("Description", 45),
            ],
          }),
          ...data.revisionHistory.map(
            (rev) =>
              new TableRow({
                children: [
                  tableCell(rev.version || "-"),
                  tableCell(rev.date || "-"),
                  tableCell(rev.author || "-"),
                  tableCell(rev.description || "-"),
                ],
              })
          ),
        ],
      })
    );
    children.push(pageBreak());
  }

  // Section 1
  children.push(sectionHeading("1", "Master Services Agreement & SOW"));
  children.push(
    bodyPara(
      `To Master Services Agreement ("MSA") between ${consultantName} (as "Consultant") and ${clientName} (as "Customer")${data.msaDate ? ` dated the ${data.msaDate}` : ""}.`
    )
  );
  children.push(
    bodyPara(
      `This STATEMENT OF WORK ("SOW") is entered into as of the ${data.sowEffectiveDate || "[Effective Date]"} (the "Effective Date") by and between ${consultantName} and ${clientName}.`
    )
  );

  // Section 2
  children.push(sectionHeading("2", "Overview"));
  children.push(
    bodyPara(data.projectOverview || "[Provide a brief description of the customer goals and what this engagement aims to achieve.]")
  );

  // Section 3
  children.push(sectionHeading("3", "Scope and Deliverables"));
  children.push(bodyPara(`${consultantShort} has been engaged to deliver the following deliverables with regards to ${projectName}:`));
  data.scopeItems.forEach((item, idx) => {
    const label = SCOPE_LABELS[idx] || String.fromCharCode(65 + idx);
    children.push(tealLabel(`${label}. ${item.title || `[Deliverable ${label}]`}`));
    children.push(bodyPara(item.description || "[Describe the workstream activities and deliverables.]"));
  });
  const hasOOS = data.outOfScope.some((o) => o.title.trim() || o.description.trim());
  if (hasOOS) {
    children.push(tealLabel("Items Out of Scope"));
    data.outOfScope
      .filter((o) => o.title.trim() || o.description.trim())
      .forEach((item) => children.push(dashItem(item.description, item.title || undefined)));
  }

  // Section 3.1
  children.push(subSectionHeading("3.1", "Assumptions"));
  children.push(
    bodyPara(
      "The following assumptions outline the conditions that must be met to successfully deliver the activities defined in this project. These assumptions ensure alignment between all parties, clarify responsibilities, and help manage expectations. Any changes to these conditions may affect the project scope, timeline, or cost, and will require mutual agreement through the Change Control process."
    )
  );
  data.assumptions.forEach((a) => children.push(dashItem(a.description, a.title || undefined)));

  // Section 3.2
  children.push(subSectionHeading("3.2", "Approach and Timing"));
  children.push(
    bodyPara(
      data.approachDescription ||
        "The duration will be approximately [X] weeks for the duration of the project depending on Customer scheduling."
    )
  );
  const validPhases = data.timelinePhases.filter((p) => p.phase || p.duration);
  if (validPhases.length > 0) {
    children.push(spacer(120));
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              navyHeaderCell("Phase", 28),
              navyHeaderCell("Duration", 18),
              navyHeaderCell("Description", 54),
            ],
          }),
          ...validPhases.map(
            (phase) =>
              new TableRow({
                children: [
                  tableCell(phase.phase || "-", true),
                  tableCell(phase.duration || "-", false, true),
                  tableCell(phase.description || "-"),
                ],
              })
          ),
        ],
      })
    );
  }

  // Section 4
  children.push(pageBreak());
  children.push(sectionHeading("4", "Customer Responsibilities"));
  children.push(
    bodyPara(
      "The successful and timely completion of this project depends significantly upon active customer participation that will be defined during the project kick-off meeting and throughout the engagement. To ensure the best outcomes, the customer is responsible for the following activities:"
    )
  );
  data.customerActivities.forEach((cat) => {
    children.push(tealLabel(`${cat.category || "[Category]"}:`));
    cat.items.filter((i) => i.trim()).forEach((item) => children.push(bulletItem(item)));
  });

  // Section 5
  children.push(pageBreak());
  children.push(sectionHeading("5", "Investment & Professional Fees"));
  children.push(
    bodyPara(
      `${consultantShort} is committed to delivering exceptional value and results tailored specifically to ${clientName} unique requirements. Our flexible engagement model operates on a time and materials basis, empowering you with full transparency and control throughout the project. Below, we present a clear estimate that reflects our commitment to maximizing your investment through efficient resource utilization, special rates for this engagement and targeted expertise.`
    )
  );
  children.push(spacer(120));
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            navyHeaderCell("Resource / Service", 22),
            navyHeaderCell("Seniority Level", 15),
            navyHeaderCell("Technology", 18),
            navyHeaderCell("Est. Total Hours", 15),
            navyHeaderCell("Special Rate", 15),
            navyHeaderCell("Est. Labor Fees", 15),
          ],
        }),
        ...data.resources.map(
          (resource) =>
            new TableRow({
              children: [
                tableCell(resource.role || "[Role]"),
                tableCell(resource.seniorityLevel, false, true),
                tableCell(resource.technology || "-", false, true),
                tableCell(String(resource.estimatedHours || 0), false, true),
                tableCell(
                  resource.specialRate > 0
                    ? `$${resource.specialRate}${resource.regularRate > 0 ? ` (Reg $${resource.regularRate})` : ""}`
                    : "-",
                  false,
                  true
                ),
                tableCell(formatCurrency(calculateResourceFee(resource), data.currency), false, true),
              ],
            })
        ),
        new TableRow({
          children: [
            new TableCell({
              columnSpan: 3,
              shading: { type: ShadingType.SOLID, color: LIGHT_GRAY, fill: LIGHT_GRAY },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: "Total Estimated Hours", bold: true, size: 20, font: "Aptos", color: NAVY })],
                }),
              ],
            }),
            new TableCell({
              shading: { type: ShadingType.SOLID, color: LIGHT_GRAY, fill: LIGHT_GRAY },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: String(totalHours), bold: true, size: 20, font: "Aptos", color: NAVY })],
                }),
              ],
            }),
            new TableCell({
              shading: { type: ShadingType.SOLID, color: LIGHT_GRAY, fill: LIGHT_GRAY },
              children: [new Paragraph({ children: [] })],
            }),
            new TableCell({
              shading: { type: ShadingType.SOLID, color: LIGHT_GRAY, fill: LIGHT_GRAY },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: formatCurrency(totalFees, data.currency), bold: true, size: 20, font: "Aptos", color: NAVY })],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );
  children.push(spacer(120));
  data.additionalNotes.filter((n) => n.trim()).forEach((note) => children.push(bulletItem(note)));

  // Section 6
  children.push(pageBreak());
  children.push(sectionHeading("6", "Approval and Authorization"));
  children.push(
    bodyPara(
      "By signing below, both parties acknowledge and agree to the scope, deliverables, responsibilities, fees, and terms described within this Statement of Work (SOW)."
    )
  );
  children.push(spacer(400));
  // Signature table
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 48, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE, size: 0, color: "auto" },
                bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
                left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                right: { style: BorderStyle.NONE, size: 0, color: "auto" },
              },
              children: [
                new Paragraph({
                  spacing: { after: 200 },
                  children: [new TextRun({ text: `${consultantName}:`, bold: true, color: NAVY, size: 22, font: "Aptos" })],
                }),
                new Paragraph({
                  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: DARK } },
                  spacing: { after: 120 },
                  children: [new TextRun({ text: "Signature:", size: 20, color: MID_GRAY, font: "Aptos" })],
                }),
                bodyPara(`Name: ${data.consultantRepName || "________________________________"}`),
                bodyPara(`Title: ${data.consultantRepTitle || "________________________________"}`),
                bodyPara("Date: ________________________________"),
              ],
            }),
            new TableCell({
              width: { size: 4, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE, size: 0, color: "auto" },
                bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
                left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                right: { style: BorderStyle.NONE, size: 0, color: "auto" },
              },
              children: [new Paragraph({ children: [] })],
            }),
            new TableCell({
              width: { size: 48, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE, size: 0, color: "auto" },
                bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
                left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                right: { style: BorderStyle.NONE, size: 0, color: "auto" },
              },
              children: [
                new Paragraph({
                  spacing: { after: 200 },
                  children: [new TextRun({ text: `${clientName}:`, bold: true, color: NAVY, size: 22, font: "Aptos" })],
                }),
                new Paragraph({
                  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: DARK } },
                  spacing: { after: 120 },
                  children: [new TextRun({ text: "Signature:", size: 20, color: MID_GRAY, font: "Aptos" })],
                }),
                bodyPara("Name: ________________________________"),
                bodyPara("Title: ________________________________"),
                bodyPara("Date: ________________________________"),
              ],
            }),
          ],
        }),
      ],
    })
  );
  children.push(spacer(400));
  children.push(
    new Paragraph({
      border: { top: { style: BorderStyle.SINGLE, size: 6, color: NAVY } },
      spacing: { before: 120 },
      children: [
        new TextRun({
          text: "This SOW becomes effective as of the date signed by both parties.",
          italics: true, size: 20, color: MID_GRAY, font: "Aptos",
        }),
      ],
    })
  );

  // ── Build & download ──
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Aptos", size: 22, color: DARK },
          paragraph: { spacing: { after: 100 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              header: convertInchesToTwip(0.5),
              footer: convertInchesToTwip(0.5),
            },
          },
        },
        headers: { default: new Header({ children: headerParas }) },
        footers: { default: new Footer({ children: [footerPara] }) },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  return blob;
}
