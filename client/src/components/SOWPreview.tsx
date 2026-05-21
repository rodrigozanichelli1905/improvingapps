// SOW Preview Component - Mirrors the Improving Toronto Inc. SOW template
// Design: Corporate Modernism - Navy #1B3A6B + Teal #00B0C8
// Faithfully replicates: cover page, wave footer, section structure, investment table

import { useSOW } from "@/contexts/SOWContext";
import {
  calculateResourceFee,
  calculateTotalFees,
  calculateTotalHours,
  formatCurrency,
  SCOPE_LABELS,
} from "@/lib/sowTypes";

// Official Improving logo image
const IMPROVING_LOGO_URL = "/improving-logo.svg";

function ImprovingLogo({ height = 36 }: { height?: number }) {
  return (
    <img
      src={IMPROVING_LOGO_URL}
      alt="Improving"
      style={{ height: `${height}px`, width: "auto", display: "block" }}
    />
  );
}

// Wave footer decoration - matches the original SOW template
function WaveFooter() {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "110px",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox="0 0 612 110"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        style={{ width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4DD9D9" stopOpacity="0.25" />
            <stop offset="70%" stopColor="#00B0C8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#00B0C8" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        {/* Dot pattern background */}
        {Array.from({ length: 7 }).map((_, row) =>
          Array.from({ length: 22 }).map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={col * 28 + 8}
              cy={row * 15 + 5}
              r="2"
              fill="#00B0C8"
              opacity="0.12"
            />
          ))
        )}
        {/* Wave shape */}
        <path
          d="M0,70 C100,30 200,85 300,65 C400,45 500,90 612,45 L612,110 L0,110 Z"
          fill="url(#waveGrad)"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          bottom: "8px",
          right: "16px",
          color: "white",
          fontSize: "8pt",
          fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
          fontWeight: 500,
        }}
      >
        www.improving.com
      </div>
    </div>
  );
}

// SOW page wrapper
function SOWPage({
  children,
  noPaddingTop = false,
}: {
  children: React.ReactNode;
  noPaddingTop?: boolean;
}) {
  return (
    <div
      className="sow-print-page"
      style={{
        position: "relative",
        backgroundColor: "white",
        width: "100%",
        minHeight: "1050px",
        paddingTop: noPaddingTop ? "28px" : "28px",
        paddingLeft: "60px",
        paddingRight: "60px",
        paddingBottom: "130px",
        boxSizing: "border-box",
        marginBottom: "12px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
        fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
        fontSize: "11pt",
        lineHeight: "1.6",
        color: "#1a1a1a",
      }}
    >
      {/* Logo shown in screen preview; hidden in print (replaced by running @page header) */}
      <div className="sow-page-header" style={{ marginBottom: "20px" }}>
        <ImprovingLogo />
      </div>
      {children}
      {/* Wave footer shown in screen preview; hidden in print (replaced by running @page footer) */}
      <div className="sow-wave-footer">
        <WaveFooter />
      </div>
    </div>
  );
}

// Section heading (numbered, dark navy)
function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <h2
      style={{
        fontSize: "14pt",
        fontWeight: 700,
        color: "#1B3A6B",
        marginTop: "18px",
        marginBottom: "8px",
        fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
        display: "flex",
        gap: "12px",
      }}
    >
      <span>{number}.</span>
      <span>{title}</span>
    </h2>
  );
}

// Sub-section heading (3.1, 3.2)
function SubSectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <h3
      style={{
        fontSize: "12pt",
        fontWeight: 700,
        color: "#1B3A6B",
        marginTop: "14px",
        marginBottom: "6px",
        fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
        display: "flex",
        gap: "12px",
      }}
    >
      <span>{number}</span>
      <span>{title}</span>
    </h3>
  );
}

// Teal-colored label (A. Data Models..., Customer Project Management:)
function TealLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        color: "#00B0C8",
        fontWeight: 700,
        fontSize: "11pt",
        marginTop: "10px",
        marginBottom: "3px",
        fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
      }}
    >
      {children}
    </p>
  );
}

// Justified body paragraph
function Para({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        textAlign: "justify",
        marginBottom: "6px",
        fontSize: "11pt",
        lineHeight: "1.6",
      }}
    >
      {children}
    </p>
  );
}

// Dash list item (- style)
function DashItem({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        gap: "8px",
        marginBottom: "5px",
        paddingLeft: "20px",
        fontSize: "11pt",
        lineHeight: "1.5",
      }}
    >
      <span style={{ flexShrink: 0, marginTop: "1px" }}>-</span>
      <span style={{ textAlign: "justify", flex: 1 }}>{children}</span>
    </div>
  );
}

// Parse duration strings into week values
function parseDurationWeeks(duration: string): number {
  if (!duration) return 1;
  const lower = duration.toLowerCase().trim();
  const num = parseFloat(lower.replace(/[^0-9.]/g, "")) || 1;
  if (lower.includes("month")) return num * 4;
  if (lower.includes("day")) return Math.max(1, Math.round(num / 5));
  return num;
}

const GANTT_COLORS = [
  "#1B3A6B", "#00B0C8", "#2E7D9F", "#0D5C8A", "#4AABBC", "#1565A0", "#00838F",
];

interface GanttPhase {
  id: string;
  phase: string;
  duration: string;
  description: string;
}

function SOWGanttChart({
  phases,
  startDate,
  tableCellStyle,
  tableHeaderStyle,
}: {
  phases: GanttPhase[];
  startDate: Date | null;
  tableCellStyle: React.CSSProperties;
  tableHeaderStyle: React.CSSProperties;
}) {
  const validPhases = phases.filter((p) => p.phase || p.duration);
  if (validPhases.length === 0) return null;

  const weekWidths = validPhases.map((p) => parseDurationWeeks(p.duration));
  const totalWeeks = weekWidths.reduce((a, b) => a + b, 0) || 1;

  // SVG dimensions
  const svgWidth = 480;
  const rowH = 24;
  const labelW = 130;
  const chartW = svgWidth - labelW - 8;
  const headerH = 20;
  const svgHeight = headerH + validPhases.length * (rowH + 4) + 8;

  // Week tick positions with optional date labels
  const weekTicks: { w: number; label: string }[] = [];
  for (let w = 1; w <= totalWeeks; w++) {
    const label = startDate ? fmtDate(addWeeksToDate(startDate, w - 1)) : `W${w}`;
    weekTicks.push({ w, label });
  }
  const tickSpacing = chartW / totalWeeks;

  return (
    <div style={{ marginTop: "12px" }}>
      {/* Gantt SVG Chart */}
      <div
        style={{
          border: "1px solid #d0d7e0",
          borderRadius: "4px",
          overflow: "hidden",
          marginBottom: "10px",
          backgroundColor: "white",
        }}
      >
        {/* Chart title bar */}
        <div
          style={{
            backgroundColor: "#1B3A6B",
            padding: "6px 12px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="0" y="2" width="4" height="8" fill="#00B0C8" rx="1" />
            <rect x="5" y="0" width="4" height="10" fill="rgba(255,255,255,0.6)" rx="1" />
            <rect x="10" y="4" width="2" height="6" fill="rgba(255,255,255,0.4)" rx="1" />
          </svg>
          <span
            style={{
              color: "white",
              fontSize: "9pt",
              fontWeight: 600,
              fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
            }}
          >
            Project Timeline
          </span>
          <span
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "8pt",
              marginLeft: "auto",
              fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
            }}
          >
            Total: {totalWeeks} week{totalWeeks !== 1 ? "s" : ""}
          </span>
        </div>

        {/* SVG Gantt */}
        <svg
          width="100%"
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: "block", backgroundColor: "#fafbfc" }}
        >
          {/* Grid lines */}
          {weekTicks.map(({ w }) => (
            <line
              key={w}
              x1={labelW + (w - 1) * tickSpacing}
              y1={0}
              x2={labelW + (w - 1) * tickSpacing}
              y2={svgHeight}
              stroke="#e8ecf0"
              strokeWidth="0.5"
            />
          ))}

          {/* Week header */}
          <rect x={labelW} y={0} width={chartW} height={headerH} fill="#f0f4f8" />
          {weekTicks.map(({ w, label }) => (
            <text
              key={w}
              x={labelW + (w - 0.5) * tickSpacing}
              y={headerH - 5}
              textAnchor="middle"
              fontSize="7"
              fill="#6a6d70"
              fontFamily="'Aptos', 'Poppins', Arial, sans-serif"
            >
              {label}
            </text>
          ))}

          {/* Phase rows */}
          {validPhases.map((phase, idx) => {
            const startW = weekWidths.slice(0, idx).reduce((a, b) => a + b, 0);
            const durW = weekWidths[idx];
            const barX = labelW + (startW / totalWeeks) * chartW;
            const barWidth = Math.max((durW / totalWeeks) * chartW, 8);
            const rowY = headerH + idx * (rowH + 4) + 2;
            const color = GANTT_COLORS[idx % GANTT_COLORS.length];

            return (
              <g key={phase.id}>
                {/* Row background */}
                <rect
                  x={0}
                  y={rowY}
                  width={svgWidth}
                  height={rowH}
                  fill={idx % 2 === 0 ? "white" : "#fafbfc"}
                />
                {/* Phase label */}
                <text
                  x={4}
                  y={rowY + rowH / 2 + 4}
                  fontSize="8"
                  fill="#32363a"
                  fontFamily="'Aptos', 'Poppins', Arial, sans-serif"
                  fontWeight="600"
                >
                  {(phase.phase || `Phase ${idx + 1}`).substring(0, 20)}
                </text>
                {/* Bar background track */}
                <rect
                  x={labelW}
                  y={rowY + 4}
                  width={chartW}
                  height={rowH - 8}
                  fill="#e8ecf0"
                  rx="3"
                />
                {/* Gantt bar */}
                <rect
                  x={barX}
                  y={rowY + 4}
                  width={barWidth}
                  height={rowH - 8}
                  fill={color}
                  rx="3"
                />
                {/* Duration label on bar */}
                {barWidth > 24 && (
                  <text
                    x={barX + barWidth / 2}
                    y={rowY + rowH / 2 + 3}
                    textAnchor="middle"
                    fontSize="7"
                    fill="white"
                    fontFamily="'Aptos', 'Poppins', Arial, sans-serif"
                    fontWeight="600"
                  >
                    {phase.duration || `${durW}w`}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Phase details table */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "10pt",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#1B3A6B" }}>
            <th style={{ ...tableHeaderStyle, width: "6%", textAlign: "center" }}>#</th>
            <th style={{ ...tableHeaderStyle, width: "28%" }}>Phase</th>
            <th style={{ ...tableHeaderStyle, width: "14%", textAlign: "center" }}>Duration</th>
            <th style={{ ...tableHeaderStyle, width: "52%" }}>Description</th>
          </tr>
        </thead>
        <tbody>
          {validPhases.map((phase, idx) => (
            <tr key={phase.id} style={{ backgroundColor: idx % 2 === 0 ? "white" : "#FAFBFC" }}>
              <td
                style={{ ...tableCellStyle, textAlign: "center" }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: "16px",
                    height: "16px",
                    borderRadius: "3px",
                    backgroundColor: GANTT_COLORS[idx % GANTT_COLORS.length],
                  }}
                />
              </td>
              <td style={{ ...tableCellStyle, fontWeight: 600 }}>{phase.phase || "-"}</td>
              <td style={{ ...tableCellStyle, textAlign: "center" }}>{phase.duration || "-"}</td>
              <td style={tableCellStyle}>{phase.description || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Bullet list item (• style)
function BulletItem({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        gap: "8px",
        marginBottom: "5px",
        paddingLeft: "20px",
        fontSize: "11pt",
        lineHeight: "1.5",
      }}
    >
      <span style={{ flexShrink: 0, marginTop: "1px" }}>•</span>
      <span style={{ textAlign: "justify", flex: 1 }}>{children}</span>
    </div>
  );
}

// Parse duration strings into week values (shared with Step5Timeline)
function parseWeeks(duration: string): number {
  if (!duration) return 1;
  const lower = duration.toLowerCase().trim();
  const num = parseFloat(lower.replace(/[^0-9.]/g, "")) || 1;
  if (lower.includes("month")) return num * 4;
  if (lower.includes("day")) return Math.max(1, Math.round(num / 5));
  return num;
}

// Add business weeks (Mon-Fri only) - 1 week = 5 business days
function addWeeksToDate(date: Date, weeks: number): Date {
  if (weeks <= 0) return new Date(date);
  const d = new Date(date);
  const dow = d.getDay();
  if (dow === 0) d.setDate(d.getDate() + 1); // Sunday -> Monday
  if (dow === 6) d.setDate(d.getDate() + 2); // Saturday -> Monday
  let daysToAdd = Math.round(weeks * 5);
  while (daysToAdd > 0) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) daysToAdd--;
  }
  return d;
}

function fmtDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function SOWPreview() {
  const { data } = useSOW();
  const startDate = data.estimatedStartDate ? new Date(data.estimatedStartDate) : null;
  const totalHours = calculateTotalHours(data.resources);
  const totalFees = calculateTotalFees(data.resources);

  const clientName = data.clientName || "[Client Name]";
  const projectName = data.projectName || "[Project Name]";
  const consultantName = data.consultantName || "IMPROVING TORONTO INC.";
  const consultantShort = consultantName.split(" ")[0] || "Improving";

  const tableHeaderStyle: React.CSSProperties = {
    padding: "8px 10px",
    textAlign: "left" as const,
    border: "1px solid #1B3A6B",
    fontWeight: 600,
    fontSize: "10pt",
    color: "white",
    fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
  };

  const tableCellStyle: React.CSSProperties = {
    padding: "7px 10px",
    border: "1px solid #d0d7e0",
    fontSize: "10pt",
    verticalAlign: "top",
  };

  return (
    <div id="sow-preview-content">
      {/* ===== COVER PAGE ===== */}
      <div
        className="sow-print-page"
        style={{
          position: "relative",
          backgroundColor: "white",
          width: "100%",
          minHeight: "1050px",
          paddingTop: "28px",
          paddingLeft: "60px",
          paddingRight: "60px",
          paddingBottom: "130px",
          boxSizing: "border-box",
          marginBottom: "12px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
          fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
        }}
      >
        <div className="sow-page-header"><ImprovingLogo /></div>
        {/* Centered cover content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "680px",
            gap: "16px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: "24pt",
              fontWeight: 700,
              color: "#1a1a1a",
              fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
              lineHeight: 1.2,
            }}
          >
            Statement of Work
          </h1>
          <h2
            style={{
              fontSize: "18pt",
              fontWeight: 700,
              color: "#1a1a1a",
              fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
              lineHeight: 1.3,
              maxWidth: "400px",
            }}
          >
            {projectName}
          </h2>

          {/* Client logo or name box */}
          <div style={{ marginTop: "48px" }}>
            {data.clientLogoBase64 ? (
              <div
                style={{
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <img
                  src={data.clientLogoBase64}
                  alt={clientName}
                  style={{ maxHeight: "80px", maxWidth: "260px", objectFit: "contain" }}
                />
                <p
                  style={{
                    fontSize: "13pt",
                    fontWeight: 600,
                    color: "#1B3A6B",
                    fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
                    margin: 0,
                  }}
                >
                  {clientName}
                </p>
              </div>
            ) : (
              <p
                style={{
                  fontSize: "20pt",
                  fontWeight: 700,
                  color: "#1B3A6B",
                  fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
                  margin: 0,
                }}
              >
                {clientName}
              </p>
            )}
          </div>

          {/* Version + CRM ID */}
          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
            {data.sowVersion && (
              <p
                style={{
                  fontSize: "10pt",
                  color: "#666",
                  fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
                }}
              >
                Version {data.sowVersion}{data.sowEffectiveDate ? ` - ${data.sowEffectiveDate}` : ""}
              </p>
            )}
            {data.crmId && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "3px 10px",
                  borderRadius: "3px",
                  border: "1px solid #d0d7e0",
                  backgroundColor: "#f5f7fa",
                }}
              >
                <span
                  style={{
                    fontSize: "8pt",
                    fontWeight: 600,
                    color: "#6a6d70",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
                  }}
                >
                  CRM ID:
                </span>
                <span
                  style={{
                    fontSize: "9pt",
                    fontWeight: 700,
                    color: "#1B3A6B",
                    fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
                    letterSpacing: "0.02em",
                  }}
                >
                  {data.crmId}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="sow-wave-footer"><WaveFooter /></div>
      </div>

      {/* ===== REVISION HISTORY PAGE ===== */}
      {data.revisionHistory.length > 0 && (
        <div
          className="sow-print-page"
          style={{
            position: "relative",
            backgroundColor: "white",
            width: "100%",
            minHeight: "400px",
            paddingTop: "28px",
            paddingLeft: "60px",
            paddingRight: "60px",
            paddingBottom: "130px",
            boxSizing: "border-box",
            marginBottom: "12px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
            fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
          }}
        >
          <div className="sow-page-header" style={{ marginBottom: "20px" }}>
            <ImprovingLogo />
          </div>

          <h2
            style={{
              fontSize: "14pt",
              fontWeight: 700,
              color: "#1B3A6B",
              marginBottom: "12px",
              fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
            }}
          >
            Document Revision History
          </h2>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "10pt",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#1B3A6B" }}>
                <th style={{ ...tableHeaderStyle, width: "12%" }}>Version</th>
                <th style={{ ...tableHeaderStyle, width: "18%" }}>Date</th>
                <th style={{ ...tableHeaderStyle, width: "25%" }}>Author</th>
                <th style={{ ...tableHeaderStyle, width: "45%" }}>Description</th>
              </tr>
            </thead>
            <tbody>
              {data.revisionHistory.map((rev, idx) => (
                <tr
                  key={rev.id}
                  style={{ backgroundColor: idx % 2 === 0 ? "white" : "#FAFBFC" }}
                >
                  <td style={tableCellStyle}>{rev.version || "-"}</td>
                  <td style={tableCellStyle}>{rev.date || "-"}</td>
                  <td style={tableCellStyle}>{rev.author || "-"}</td>
                  <td style={tableCellStyle}>{rev.description || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="sow-wave-footer"><WaveFooter /></div>
        </div>
      )}

      {/* ===== PAGE 2: SECTIONS 1-3 ===== */}
      <SOWPage>
        {/* Section 1 */}
        <SectionHeading number="1" title="Master Services Agreement &amp; SOW" />
        <Para>
          To Master Services Agreement (&quot;MSA&quot;) between{" "}
          <strong>{consultantName}</strong> (as &quot;Consultant&quot;) and{" "}
          <strong>{clientName}</strong> (as &quot;Customer&quot;)
          {data.msaDate ? ` dated the ${data.msaDate}` : ""}.
        </Para>
        <Para>
          This STATEMENT OF WORK (&quot;SOW&quot;) is entered into as of the{" "}
          {data.sowEffectiveDate || "[Effective Date]"} (the &quot;Effective Date&quot;) by and
          between {consultantName} and {clientName}.
        </Para>

        {/* Section 2 */}
        <SectionHeading number="2" title="Overview" />
        <Para>
          {data.projectOverview ||
            "[Provide a brief description of the customer goals and what this engagement aims to achieve.]"}
        </Para>

        {/* Section 3 */}
        <SectionHeading number="3" title="Scope and Deliverables" />
        <Para>
          {consultantShort} has been engaged to deliver the following deliverables with regards to{" "}
          {projectName}:
        </Para>

        {data.scopeItems.map((item, index) => {
          const label = SCOPE_LABELS[index] || String.fromCharCode(65 + index);
          return (
            <div key={item.id}>
              <TealLabel>
                {label}. {item.title || `[Deliverable ${label}]`}
              </TealLabel>
              <Para>
                {item.description ||
                  "[Describe the workstream activities and deliverables.]"}
              </Para>
            </div>
          );
        })}

        {/* Out of Scope */}
        {data.outOfScope.some((o) => o.title.trim() || o.description.trim()) && (
          <>
            <TealLabel>Items Out of Scope</TealLabel>
            {data.outOfScope
              .filter((o) => o.title.trim() || o.description.trim())
              .map((item) => (
                <DashItem key={item.id}>
                  {item.title ? <strong>{item.title}</strong> : null}
                  {item.title && item.description ? " - " : null}
                  {item.description || null}
                </DashItem>
              ))}
          </>
        )}
      </SOWPage>

      {/* ===== PAGE 3: ASSUMPTIONS & TIMING ===== */}
      <SOWPage>
        <SubSectionHeading number="3.1" title="Assumptions" />
        <Para>
          The following assumptions outline the conditions that must be met to successfully deliver
          the activities defined in this project. These assumptions ensure alignment between all
          parties, clarify responsibilities, and help manage expectations. Any changes to these
          conditions may affect the project scope, timeline, or cost, and will require mutual
          agreement through the Change Control process.
        </Para>

        {data.assumptions.map((assumption) => (
          <DashItem key={assumption.id}>
            {assumption.title ? <strong>{assumption.title}</strong> : null}
            {assumption.title && assumption.description ? <br /> : null}
            {assumption.description || (assumption.title ? null : "[Assumption description]")}
          </DashItem>
        ))}

        <SubSectionHeading number="3.2" title="Approach and Timing" />
        <Para>
          {data.approachDescription ||
            "The duration will be approximately [X] weeks for the duration of the project depending on Customer scheduling."}
        </Para>

        {data.timelinePhases.some((p) => p.phase || p.duration || p.description) && (
          <SOWGanttChart phases={data.timelinePhases} startDate={startDate} tableCellStyle={tableCellStyle} tableHeaderStyle={tableHeaderStyle} />
        )}
      </SOWPage>

      {/* ===== PAGE 4: CUSTOMER RESPONSIBILITIES ===== */}
      <SOWPage>
        <SectionHeading number="4" title="Customer Responsibilities" />
        <Para>
          The successful and timely completion of this project depends significantly upon active
          customer participation that will be defined during the project kick-off meeting and
          throughout the engagement. To ensure the best outcomes, the customer is responsible for
          the following activities:
        </Para>

        {data.customerActivities.map((cat) => (
          <div key={cat.id}>
            <TealLabel>{cat.category || "[Category]"}:</TealLabel>
            {cat.items
              .filter((i) => i.trim())
              .map((item, idx) => (
                <BulletItem key={idx}>{item}</BulletItem>
              ))}
          </div>
        ))}
      </SOWPage>

      {/* ===== PAGE 5: INVESTMENT & FEES ===== */}
      <SOWPage>
        <SectionHeading number="5" title="Investment &amp; Professional Fees" />
        <Para>
          {consultantShort} is committed to delivering exceptional value and results tailored
          specifically to {clientName} unique requirements. Our flexible engagement model operates
          on a <strong>time and materials basis</strong>, empowering you with full transparency and
          control throughout the project. Below, we present a clear estimate that reflects our
          commitment to maximizing your investment through efficient resource utilization,{" "}
          <u>special rates for this engagement</u> and targeted expertise.
        </Para>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "16px",
            fontSize: "10pt",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#1B3A6B" }}>
              <th style={{ ...tableHeaderStyle, width: "22%" }}>Resource / Service</th>
              <th style={{ ...tableHeaderStyle, width: "15%", textAlign: "center" }}>
                Seniority Level
              </th>
              <th style={{ ...tableHeaderStyle, width: "18%", textAlign: "center" }}>
                Technology
              </th>
              <th style={{ ...tableHeaderStyle, width: "15%", textAlign: "center" }}>
                Est. Total Hours
              </th>
              <th style={{ ...tableHeaderStyle, width: "15%", textAlign: "center" }}>
                Special Rate
              </th>
              <th style={{ ...tableHeaderStyle, width: "15%", textAlign: "right" }}>
                Est. Labor Fees
              </th>
            </tr>
          </thead>
          <tbody>
            {data.resources.map((resource, idx) => (
              <tr
                key={resource.id}
                style={{ backgroundColor: idx % 2 === 0 ? "white" : "#FAFBFC" }}
              >
                <td style={tableCellStyle}>{resource.role || "[Role]"}</td>
                <td style={{ ...tableCellStyle, textAlign: "center" }}>
                  {resource.seniorityLevel}
                </td>
                <td style={{ ...tableCellStyle, textAlign: "center" }}>
                  {resource.technology || "-"}
                </td>
                <td style={{ ...tableCellStyle, textAlign: "center" }}>
                  {resource.estimatedHours || 0}
                </td>
                <td style={{ ...tableCellStyle, textAlign: "center" }}>
                  {resource.specialRate > 0
                    ? `$${resource.specialRate}${resource.regularRate > 0 ? ` (Reg $${resource.regularRate})` : ""}`
                    : "-"}
                </td>
                <td style={{ ...tableCellStyle, textAlign: "right", fontWeight: 500 }}>
                  {formatCurrency(calculateResourceFee(resource), data.currency)}
                </td>
              </tr>
            ))}
            <tr
              style={{
                backgroundColor: "#EEF2F7",
                fontWeight: 700,
              }}
            >
              <td
                style={{ ...tableCellStyle, fontWeight: 700 }}
                colSpan={3}
              >
                Total Estimated Hours
              </td>
              <td style={{ ...tableCellStyle, textAlign: "center", fontWeight: 700 }}>
                {totalHours}
              </td>
              <td style={tableCellStyle} />
              <td style={{ ...tableCellStyle, textAlign: "right", fontWeight: 700 }}>
                {formatCurrency(totalFees, data.currency)}
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ marginTop: "16px" }}>
          {data.additionalNotes.filter((n) => n.trim()).map((note, idx) => (
            <BulletItem key={idx}>{note}</BulletItem>
          ))}
        </div>
      </SOWPage>

      {/* ===== PAGE 6: APPROVAL & AUTHORIZATION ===== */}
      <SOWPage>
        <SectionHeading number="6" title="Approval and Authorization" />
        <Para>
          By signing below, both parties acknowledge and agree to the scope, deliverables,
          responsibilities, fees, and terms described within this Statement of Work (SOW).
        </Para>

        <div
          style={{
            marginTop: "48px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "60px",
          }}
        >
          {/* Consultant */}
          <div>
            <p
              style={{
                fontWeight: 600,
                marginBottom: "28px",
                color: "#1B3A6B",
                fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
              }}
            >
              {consultantName}:
            </p>
            <div style={{ marginBottom: "20px" }}>
              <p style={{ fontSize: "10pt", marginBottom: "2px", color: "#555" }}>Signature:</p>
              <div
                style={{
                  borderBottom: "1px solid #1a1a1a",
                  height: "28px",
                  marginBottom: "12px",
                }}
              />
            </div>
            <p style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Name: {data.consultantRepName || "________________________________"}
            </p>
            <p style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Title: {data.consultantRepTitle || "________________________________"}
            </p>
            <p style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Date: ________________________________
            </p>
          </div>

          {/* Customer */}
          <div>
            <p
              style={{
                fontWeight: 600,
                marginBottom: "28px",
                color: "#1B3A6B",
                fontFamily: "'Aptos', 'Poppins', Arial, sans-serif",
              }}
            >
              {clientName}:
            </p>
            <div style={{ marginBottom: "20px" }}>
              <p style={{ fontSize: "10pt", marginBottom: "2px", color: "#555" }}>Signature:</p>
              <div
                style={{
                  borderBottom: "1px solid #1a1a1a",
                  height: "28px",
                  marginBottom: "12px",
                }}
              />
            </div>
            <p style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Name: ________________________________
            </p>
            <p style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Title: ________________________________
            </p>
            <p style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Date: ________________________________
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: "60px",
            borderTop: "1.5px solid #1B3A6B",
            paddingTop: "12px",
          }}
        >
          <p style={{ fontSize: "10pt", color: "#666", fontStyle: "italic" }}>
            This SOW becomes effective as of the date signed by both parties.
          </p>
        </div>
      </SOWPage>
    </div>
  );
}
