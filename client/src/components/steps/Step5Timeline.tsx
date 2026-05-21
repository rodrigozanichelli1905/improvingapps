// Step 5 - Timeline (with start date + date-aware Gantt chart)
// Design: SAP Horizon Light - Navy #1B3A6B + Teal #00B0C8

import { useSOW } from "@/contexts/SOWContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, BarChart3, RefreshCw, CalendarDays } from "lucide-react";
import AIEnrichButton from "@/components/AIEnrichButton";

// Parse duration strings like "2 weeks", "1 week", "3 days", "1 month" into numeric week values
function parseDurationWeeks(duration: string): number {
  if (!duration) return 1;
  const lower = duration.toLowerCase().trim();
  const num = parseFloat(lower.replace(/[^0-9.]/g, "")) || 1;
  if (lower.includes("month")) return num * 4;
  if (lower.includes("day")) return Math.max(1, Math.round(num / 5));
  return num;
}

// Format a date as "MMM D" (e.g. "Jun 2")
function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Add business weeks (Mon-Fri) to a date
// Each "week" = 5 business days; skips weekends
function addBusinessWeeks(date: Date, weeks: number): Date {
  if (weeks <= 0) return new Date(date);
  const d = new Date(date);
  // Snap start to next Monday if it falls on a weekend
  const dow = d.getDay();
  if (dow === 0) d.setDate(d.getDate() + 1); // Sunday -> Monday
  if (dow === 6) d.setDate(d.getDate() + 2); // Saturday -> Monday
  let businessDaysToAdd = Math.round(weeks * 5);
  while (businessDaysToAdd > 0) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) businessDaysToAdd--;
  }
  return d;
}

// Alias for backward compat
const addWeeks = addBusinessWeeks;

// Parse a date string into a Date object (supports ISO and common formats)
function parseStartDate(str: string): Date | null {
  if (!str) return null;
  const d = new Date(str);
  if (!isNaN(d.getTime())) return d;
  return null;
}

const PHASE_COLORS = [
  "#1B3A6B", "#00B0C8", "#2E7D9F", "#0D5C8A", "#4AABBC", "#1565A0", "#00838F",
];

interface GanttPhase {
  id: string;
  phase: string;
  duration: string;
  description: string;
}

function GanttChart({
  phases,
  startDate,
}: {
  phases: GanttPhase[];
  startDate: Date | null;
}) {
  const validPhases = phases.filter((p) => p.phase || p.duration);
  if (validPhases.length === 0) return null;

  const weekWidths = validPhases.map((p) => parseDurationWeeks(p.duration));
  const totalWeeks = weekWidths.reduce((a, b) => a + b, 0) || 1;

  // Build week tick marks with optional dates
  const weekTicks: { label: string; week: number }[] = [];
  for (let w = 1; w <= totalWeeks; w++) {
    let label = `W${w}`;
    if (startDate) {
      const tickDate = addWeeks(startDate, w - 1);
      label = formatShortDate(tickDate);
    }
    weekTicks.push({ label, week: w });
  }

  // Compute phase start/end dates for display
  const phaseInfo = validPhases.map((phase, idx) => {
    const startWeek = weekWidths.slice(0, idx).reduce((a, b) => a + b, 0);
    const durW = weekWidths[idx];
    const endWeek = startWeek + durW;
    let dateRange = "";
    if (startDate) {
      const phaseStart = addWeeks(startDate, startWeek);
      const phaseEnd = addWeeks(startDate, endWeek);
      dateRange = `${formatShortDate(phaseStart)} - ${formatShortDate(phaseEnd)}`;
    }
    return { startWeek, durW, dateRange };
  });

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden bg-white">
      {/* Chart header */}
      <div
        className="flex items-center gap-2 px-4 py-2.5"
        style={{ backgroundColor: "#1B3A6B" }}
      >
        <BarChart3 className="h-4 w-4 text-white/80" />
        <span className="text-xs font-semibold text-white">Project Timeline</span>
        {startDate && (
          <span className="text-xs text-white/50 ml-1">
            Starting {formatShortDate(startDate)}
          </span>
        )}
        <span className="text-xs text-white/50 ml-auto">
          {totalWeeks} week{totalWeeks !== 1 ? "s" : ""} total
          {startDate && (
            <> · Ends {formatShortDate(addWeeks(startDate, totalWeeks))}</>
          )}
        </span>
      </div>

      <div className="p-4">
        {/* Week header */}
        <div className="flex mb-3" style={{ paddingLeft: "140px" }}>
          {weekTicks.map(({ label, week }) => (
            <div
              key={week}
              className="flex-1 text-center font-medium"
              style={{ minWidth: "28px", fontSize: "9px", color: "#6a6d70" }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Phase rows */}
        <div className="space-y-2">
          {validPhases.map((phase, idx) => {
            const { startWeek, durW, dateRange } = phaseInfo[idx];
            const startPct = (startWeek / totalWeeks) * 100;
            const widthPct = (durW / totalWeeks) * 100;
            const color = PHASE_COLORS[idx % PHASE_COLORS.length];

            return (
              <div key={phase.id} className="flex items-center gap-2">
                {/* Phase label */}
                <div
                  className="flex-shrink-0 text-xs font-semibold truncate"
                  style={{ width: "132px", color: "#1B3A6B" }}
                  title={phase.phase}
                >
                  {phase.phase || `Phase ${idx + 1}`}
                </div>

                {/* Bar track */}
                <div className="flex-1 relative h-6 rounded bg-gray-100">
                  <div
                    className="absolute top-0 h-full rounded flex items-center px-2 gap-1"
                    style={{
                      left: `${startPct}%`,
                      width: `${widthPct}%`,
                      backgroundColor: color,
                      minWidth: "28px",
                    }}
                  >
                    <span className="text-[9px] text-white font-semibold truncate">
                      {phase.duration || `${durW}w`}
                    </span>
                  </div>
                </div>

                {/* Date range label */}
                {dateRange && (
                  <div
                    className="flex-shrink-0 text-[9px] font-medium"
                    style={{ width: "100px", color: "#6a6d70" }}
                  >
                    {dateRange}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-gray-100">
          {validPhases.map((phase, idx) => (
            <div key={phase.id} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: PHASE_COLORS[idx % PHASE_COLORS.length] }}
              />
              <span className="text-[10px] text-gray-500">
                {phase.phase || `Phase ${idx + 1}`}
                {phaseInfo[idx].dateRange && (
                  <span className="text-gray-400 ml-1">({phaseInfo[idx].dateRange})</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Step5Timeline() {
  const {
    data,
    updateField,
    addTimelinePhase,
    updateTimelinePhase,
    removeTimelinePhase,
  } = useSOW();

  const startDate = parseStartDate(data.estimatedStartDate);
  const hasPhases = data.timelinePhases.some((p) => p.phase || p.duration);

  const handleAutoApproach = () => {
    const validPhases = data.timelinePhases.filter((p) => p.phase);
    if (validPhases.length === 0) return;
    const totalWeeks = data.timelinePhases
      .map((p) => parseDurationWeeks(p.duration))
      .reduce((a, b) => a + b, 0);
    const phaseList = validPhases.map((p) => `${p.phase} (${p.duration || "TBD"})`).join(", ");
    let desc = `The engagement is structured across ${validPhases.length} phase${validPhases.length > 1 ? "s" : ""} with a total estimated duration of approximately ${totalWeeks} week${totalWeeks !== 1 ? "s" : ""}: ${phaseList}.`;
    if (startDate) {
      const endDate = addWeeks(startDate, totalWeeks);
      desc += ` The project is estimated to start on ${formatShortDate(startDate)} and conclude by ${formatShortDate(endDate)}.`;
    }
    desc += " Precise timelines will be confirmed as part of the project management activities. Consultant will perform work through remote activities, and details of work arrangement will be clarified during the project kick-off meeting and throughout the engagement.";
    updateField("approachDescription", desc);
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-semibold mb-1" style={{ color: "#32363a" }}>Approach and Timeline</h2>
        <p className="text-sm" style={{ color: "#6a6d70" }}>
          Define the project phases and durations. Add an estimated start date to see real calendar dates on the Gantt chart.
        </p>
      </div>

      {/* Estimated Start Date */}
      <div className="border border-gray-200 rounded-lg p-4 bg-white">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="h-4 w-4" style={{ color: "#0070f2" }} />
          <Label className="text-sm font-semibold" style={{ color: "#32363a" }}>
            Estimated Start Date
          </Label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input
              type="date"
              value={data.estimatedStartDate}
              onChange={(e) => updateField("estimatedStartDate", e.target.value)}
              className="border-gray-200 focus:border-[#0070f2] text-sm h-9 bg-white"
            />
            <p className="text-xs mt-1" style={{ color: "#6a6d70" }}>
              {startDate
                ? `Project starts ${formatShortDate(startDate)}`
                : "Optional - enables calendar dates on the chart"}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline Phases */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="sap-section-label">Timeline Phases</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addTimelinePhase}
            className="border-gray-300 text-gray-600 hover:bg-gray-50 gap-1.5 h-8"
          >
            <Plus className="h-3.5 w-3.5" /> Add Phase
          </Button>
        </div>

        <div className="space-y-3">
          {data.timelinePhases.map((phase, idx) => {
            // Compute this phase's date range for the label
            const weekWidths = data.timelinePhases.map((p) => parseDurationWeeks(p.duration));
            const startWeek = weekWidths.slice(0, idx).reduce((a, b) => a + b, 0);
            const durW = weekWidths[idx];
            let dateRange = "";
            if (startDate) {
              const phaseStart = addWeeks(startDate, startWeek);
              const phaseEnd = addWeeks(startDate, startWeek + durW);
              dateRange = `${formatShortDate(phaseStart)} - ${formatShortDate(phaseEnd)}`;
            }

            return (
              <div
                key={phase.id}
                className="border border-gray-200 rounded-lg p-4 bg-white space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold"
                    style={{ backgroundColor: PHASE_COLORS[idx % PHASE_COLORS.length] }}
                  >
                    {idx + 1}
                  </div>
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-gray-600">Phase Name</Label>
                      <Input
                        placeholder="e.g. Phase 1 - Discovery"
                        value={phase.phase}
                        onChange={(e) => updateTimelinePhase(phase.id, { phase: e.target.value })}
                        className="border-gray-200 focus:border-[#0070f2] text-sm h-9 bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-gray-600">Duration</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="e.g. 2 weeks"
                          value={phase.duration}
                          onChange={(e) => updateTimelinePhase(phase.id, { duration: e.target.value })}
                          className="border-gray-200 focus:border-[#0070f2] text-sm h-9 bg-white flex-1"
                        />
                        {dateRange && (
                          <span
                            className="text-[10px] font-medium flex-shrink-0 px-2 py-1 rounded"
                            style={{ backgroundColor: "#e8f1fd", color: "#0070f2", whiteSpace: "nowrap" }}
                          >
                            {dateRange}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {data.timelinePhases.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTimelinePhase(phase.id)}
                      className="h-8 w-8 text-gray-400 hover:text-red-500 flex-shrink-0 mt-4"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
                <div className="space-y-1.5 pl-9">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold text-gray-600">Phase Description</Label>
                    <AIEnrichButton
                      section="assumption"
                      currentText={phase.description}
                      itemTitle={phase.phase}
                      onEnriched={(text) => updateTimelinePhase(phase.id, { description: text })}
                      label="Enrich with AI"
                    />
                  </div>
                  <Textarea
                    placeholder="Describe the key activities and milestones in this phase..."
                    value={phase.description}
                    onChange={(e) => updateTimelinePhase(phase.id, { description: e.target.value })}
                    className="min-h-[60px] border-gray-200 focus:border-[#0070f2] text-sm resize-none bg-white"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gantt Chart */}
      {hasPhases && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="sap-section-label">Timeline Chart</span>
            <span className="text-xs" style={{ color: "#6a6d70" }}>
              {startDate ? "Showing calendar dates" : "Add a start date to show calendar dates"}
            </span>
          </div>
          <GanttChart phases={data.timelinePhases} startDate={startDate} />
        </div>
      )}

      {/* Approach Description */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="sap-section-label">Approach Description</span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleAutoApproach}
              className="gap-1.5 text-xs h-8 hover:bg-gray-100"
              style={{ color: "#32363a" }}
              title="Auto-generate approach text from phases and start date"
            >
              <RefreshCw className="h-3 w-3" />
              Auto-generate
            </Button>
            <AIEnrichButton
              section="assumption"
              currentText={data.approachDescription}
              itemTitle="Approach and Timing"
              onEnriched={(text) => updateField("approachDescription", text)}
              label="Enrich with AI"
            />
          </div>
        </div>
        <Textarea
          placeholder="Describe the overall approach, duration, and delivery method..."
          value={data.approachDescription}
          onChange={(e) => updateField("approachDescription", e.target.value)}
          className="min-h-[100px] border-gray-200 focus:border-[#0070f2] text-sm resize-none bg-white"
        />
      </div>
    </div>
  );
}
