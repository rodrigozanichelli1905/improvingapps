// SOW Generator - Main Application Page
// Design: SAP Horizon Light Theme
// White shell header, light gray sidebar, blue active states, clean content area

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSOW } from "@/contexts/SOWContext";
import SOWPreview from "@/components/SOWPreview";
import Step1ProjectInfo from "@/components/steps/Step1ProjectInfo";
import Step2Overview from "@/components/steps/Step2Overview";
import Step3Scope from "@/components/steps/Step3Scope";
import Step4Assumptions from "@/components/steps/Step4Assumptions";
import Step5Timeline from "@/components/steps/Step5Timeline";
import Step6CustomerActivities from "@/components/steps/Step6CustomerActivities";
import Step7Resources from "@/components/steps/Step7Resources";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  FileDown,
  Printer,
  RotateCcw,
  CheckCircle2,
  Building2,
  AlignLeft,
  Layers,
  ShieldCheck,
  CalendarDays,
  Users,
  DollarSign,
  Sparkles,
  Loader2,
  PanelRightOpen,
  PanelRightClose,
  FolderOpen,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { nanoid } from "nanoid";
import ProposalLibrary from "@/components/ProposalLibrary";
import { saveProposal } from "@/lib/proposalStorage";
import { generateFullSOW } from "@/lib/anthropic";
import { generateSOWDocx } from "@/lib/generateDocx";

const STEPS = [
  { id: 0, label: "Project Info",  description: "Client & project details",   icon: Building2,    component: Step1ProjectInfo },
  { id: 1, label: "Overview",      description: "Project description",         icon: AlignLeft,    component: Step2Overview },
  { id: 2, label: "Scope",         description: "Deliverables & out of scope", icon: Layers,       component: Step3Scope },
  { id: 3, label: "Assumptions",   description: "Project assumptions",         icon: ShieldCheck,  component: Step4Assumptions },
  { id: 4, label: "Timeline",      description: "Phases & Gantt chart",        icon: CalendarDays, component: Step5Timeline },
  { id: 5, label: "Customer",      description: "Customer responsibilities",   icon: Users,        component: Step6CustomerActivities },
  { id: 6, label: "Investment",    description: "Resources & fees",            icon: DollarSign,   component: Step7Resources },
];

export default function Home() {
  const { currentStep, setCurrentStep, resetData, data, updateField, currentProposalId, setCurrentProposalId } = useSOW();
  const [showPreview, setShowPreview] = useState(false);
  const [fullPreviewMode, setFullPreviewMode] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  const handleQuickSave = () => {
    const saved = saveProposal(data, currentProposalId || undefined);
    setCurrentProposalId(saved.id);
    toast.success("Proposal saved!", { description: saved.name, duration: 2500 });
  };

  const CurrentStepComponent = STEPS[currentStep].component;

  const handlePrint = () => {
    const printContent = document.getElementById("sow-preview-content");
    if (!printContent) return;
    const win = window.open("", "_blank");
    if (!win) { toast.error("Please allow popups to print the SOW."); return; }
    win.document.write(`<!DOCTYPE html><html><head>
      <title>SOW - ${data.clientName || "Client"} - ${data.projectName || "Project"}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Aptos', 'Poppins', Arial, sans-serif; font-size: 11pt; color: #1a1a1a; background: white; }
        @page {
          size: A4;
          margin: 22mm 18mm 28mm 18mm;
          @top-left {
            content: element(page-header);
          }
          @bottom-right {
            content: element(page-footer);
          }
        }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          /* Remove the decorative wave divs from print - they are replaced by CSS footer */
          .sow-wave-footer { display: none !important; }
          /* Each SOW page div becomes a real printed page */
          .sow-print-page {
            page-break-after: always;
            page-break-inside: avoid;
            min-height: unset !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
          }
          .sow-print-page:last-child { page-break-after: auto; }
        }
        /* Running header element */
        #print-header {
          position: running(page-header);
          display: flex;
          align-items: center;
          padding-bottom: 6px;
          border-bottom: 1px solid #e5e5e5;
        }
        #print-header img { height: 28px; width: auto; }
        /* Running footer element */
        #print-footer {
          position: running(page-footer);
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding-top: 6px;
          border-top: 2px solid #00B0C8;
          font-family: 'Aptos', 'Poppins', Arial, sans-serif;
          font-size: 8pt;
          color: #6a6d70;
        }
        /* Fallback for browsers without CSS running elements: hide header/footer divs inside pages */
        .sow-page-header { display: none; }
        /* Wave footer: hide in print, show in screen preview */
        @media screen { .sow-wave-footer { display: block; } }
      </style>
    </head><body>
      <div id="print-header">
        <img src="/improving-logo.svg" alt="Improving" />
      </div>
      <div id="print-footer">www.improving.com</div>
      ${printContent.innerHTML}
    </body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 500);
  };

  const [isGeneratingFull, setIsGeneratingFull] = useState(false);

  const handleGenerateFullSOW = async () => {
    if (!data.clientName && !data.projectName) { toast.error("Please fill in the Client Name and Project Name first."); return; }
    setIsGeneratingFull(true);
    try {
      const c = await generateFullSOW(data.clientName, data.projectName, data.projectOverview);
      if (!c || typeof c !== "object") { toast.error("AI generation failed. Please try again."); return; }
      if (c.projectOverview) updateField("projectOverview", c.projectOverview);
      if (c.approachDescription) updateField("approachDescription", c.approachDescription);
      const labels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (Array.isArray(c.scopeItems) && c.scopeItems.length > 0)
        updateField("scopeItems", c.scopeItems.map((s: any, i: number) => ({ id: nanoid(), label: labels[i] || String.fromCharCode(65 + i), title: s.title || "", description: s.description || "" })));
      if (Array.isArray(c.assumptions) && c.assumptions.length > 0)
        updateField("assumptions", c.assumptions.map((a: any) => ({ id: nanoid(), title: a.title || "", description: a.description || "" })));
      if (Array.isArray(c.outOfScope) && c.outOfScope.length > 0)
        updateField("outOfScope", c.outOfScope.map((o: any) => ({ id: nanoid(), description: typeof o === "string" ? o : (o.description || "") })));
      if (Array.isArray(c.timelinePhases) && c.timelinePhases.length > 0)
        updateField("timelinePhases", c.timelinePhases.map((p: any) => ({ id: nanoid(), phase: p.phase || "", duration: p.duration || "", description: p.description || "" })));
      if (Array.isArray(c.customerActivities) && c.customerActivities.length > 0)
        updateField("customerActivities", c.customerActivities.map((cat: any) => ({ id: nanoid(), category: cat.category || "", items: Array.isArray(cat.items) ? cat.items : [""] })));
      toast.success("Full SOW generated by AI!", { description: "All sections populated. Review and adjust as needed.", duration: 5000 });
      setCurrentStep(1);
    } catch (err: any) {
      toast.error("AI generation failed", { description: err.message || "Please try again." });
    } finally {
      setIsGeneratingFull(false);
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all data? This cannot be undone.")) { resetData(); toast.success("SOW data has been reset."); }
  };

  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);

  const handleDownloadDocx = async () => {
    setIsGeneratingDocx(true);
    try {
      const blob = await generateSOWDocx(data);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SOW-${(data.clientName || "Client").replace(/\s+/g, "-")}-${(data.projectName || "Project").replace(/\s+/g, "-")}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("DOCX downloaded successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate DOCX. Please try again.");
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  // ── Full Preview Mode ──
  if (fullPreviewMode) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#f5f6f7" }}>
        <header className="sap-shell-header flex-shrink-0 flex items-center justify-between px-5" style={{ minHeight: "48px" }}>
          <div className="flex items-center gap-3">
            <img src="/improving-logo.svg" alt="Improving" style={{ height: "24px", width: "auto" }} />
            <div className="w-px h-4 bg-gray-200 mx-1" />
            <span className="text-sm font-semibold text-gray-700">SOW Generator</span>
            <span className="text-gray-400 text-xs">/</span>
            <span className="text-sm text-gray-500">Document Preview</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setFullPreviewMode(false)} className="gap-1.5 text-xs h-8 border-gray-300 text-gray-600">
              <PanelRightClose className="h-3.5 w-3.5" /> Back to Form
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadDocx} disabled={isGeneratingDocx}
              className="gap-1.5 text-xs h-8 border-gray-300 text-gray-600 hover:bg-gray-50">
              {isGeneratingDocx ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
              {isGeneratingDocx ? "Generating..." : "Download DOCX"}
            </Button>
            <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs h-8 font-medium" style={{ backgroundColor: "#0070f2", color: "white" }}>
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-[860px] mx-auto"><SOWPreview /></div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#f5f6f7" }}>

      {/* ── SAP Horizon Shell Header (white) ── */}
      <header className="sap-shell-header flex-shrink-0 flex items-center justify-between px-5" style={{ minHeight: "48px" }}>
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <img
            src="/improving-logo.svg"
            alt="Improving"
            style={{ height: "24px", width: "auto" }}
          />
          <div className="w-px h-4 bg-gray-200 mx-0.5" />
          <span className="text-sm font-semibold" style={{ color: "#32363a" }}>SOW Generator</span>
          <span
            className="text-[10px] px-2 py-0.5 rounded-full font-semibold border"
            style={{ color: "#0070f2", borderColor: "#0070f2", backgroundColor: "#e8f1fd" }}
          >
            T&amp;M
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleReset}
            className="gap-1.5 text-xs h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
          <Button variant="ghost" size="sm" onClick={handleQuickSave}
            className="gap-1.5 text-xs h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100">
            <Save className="h-3.5 w-3.5" /> Save
          </Button>
          <div className="w-px h-4 bg-gray-200" />
          <Button size="sm" onClick={handleGenerateFullSOW} disabled={isGeneratingFull}
            className="gap-1.5 text-xs h-8 font-medium border"
            style={{ backgroundColor: "white", color: "#0070f2", borderColor: "#0070f2" }}
            title="Generate all SOW sections using AI">
            {isGeneratingFull ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {isGeneratingFull ? "Generating..." : "Generate Full SOW"}
          </Button>
          <Button size="sm" onClick={handleDownloadDocx} disabled={isGeneratingDocx}
            variant="outline"
            className="gap-1.5 text-xs h-8 font-medium border-gray-300 text-gray-600 hover:bg-gray-50">
            {isGeneratingDocx ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
            {isGeneratingDocx ? "Generating..." : "Download DOCX"}
          </Button>
          <Button size="sm" onClick={handlePrint}
            className="gap-1.5 text-xs h-8 font-medium"
            style={{ backgroundColor: "#0070f2", color: "white" }}>
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </Button>
        </div>
      </header>

      {/* ── Main Body ── */}
      <div className="flex overflow-hidden" style={{ flex: "1 1 0", minHeight: 0 }}>

        {/* ── SAP Horizon Sidebar (light gray) ── */}
        <aside className="sap-sidebar flex-shrink-0 flex flex-col" style={{ width: "220px" }}>

          {/* App label */}
          <div className="px-4 pt-4 pb-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#6a6d70" }}>
              Proposal Wizard
            </p>
          </div>

          {/* Progress */}
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px]" style={{ color: "#6a6d70" }}>
                {currentStep + 1} of {STEPS.length} steps
              </span>
              <span className="text-[11px] font-semibold" style={{ color: "#0070f2" }}>
                {Math.round(((currentStep + 1) / STEPS.length) * 100)}%
              </span>
            </div>
            <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: "#e5e5e5" }}>
              <div
                className="h-full rounded-full transition-all duration-400"
                style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%`, backgroundColor: "#0070f2" }}
              />
            </div>
          </div>

          <div className="mx-4 mb-1" style={{ borderTop: "1px solid #e5e5e5" }} />

          {/* Step list */}
          <nav className="flex-1 overflow-y-auto py-1">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === currentStep;
              const isCompleted = idx < currentStep;
              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(idx)}
                  className={`sap-nav-item w-full flex items-center gap-3 px-4 py-2.5 text-left ${isActive ? "active" : ""}`}
                >
                  <div
                    className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: isActive ? "#0070f2" : isCompleted ? "#e8f1fd" : "#e5e5e5",
                    }}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#0070f2" }} />
                    ) : (
                      <Icon className="h-3 w-3" style={{ color: isActive ? "white" : "#6a6d70" }} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium leading-tight truncate"
                      style={{ color: isActive ? "#0070f2" : isCompleted ? "#32363a" : "#6a6d70" }}>
                      {step.label}
                    </p>
                    <p className="text-[11px] leading-tight truncate mt-0.5" style={{ color: "#6a6d70" }}>
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Bottom: Library + Preview toggles */}
          <div className="py-2" style={{ borderTop: "1px solid #e5e5e5" }}>
            <button
              onClick={() => { setShowLibrary((v) => !v); setShowPreview(false); }}
              className={`sap-nav-item w-full flex items-center gap-3 px-4 py-2 text-left ${showLibrary ? "active" : ""}`}
            >
              <FolderOpen className="h-3.5 w-3.5 flex-shrink-0" style={{ color: showLibrary ? "#0070f2" : "#6a6d70" }} />
              <span className="text-[13px] font-medium" style={{ color: showLibrary ? "#0070f2" : "#6a6d70" }}>My Proposals</span>
            </button>
            <button
              onClick={() => { setShowPreview((v) => !v); setShowLibrary(false); }}
              className={`sap-nav-item w-full flex items-center gap-3 px-4 py-2 text-left ${showPreview ? "active" : ""}`}
            >
              {showPreview
                ? <PanelRightClose className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#0070f2" }} />
                : <PanelRightOpen className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#6a6d70" }} />}
              <span className="text-[13px] font-medium" style={{ color: showPreview ? "#0070f2" : "#6a6d70" }}>
                {showPreview ? "Hide Preview" : "Live Preview"}
              </span>
            </button>
            <button
              onClick={() => setFullPreviewMode(true)}
              className="sap-nav-item w-full flex items-center gap-3 px-4 py-2 text-left"
            >
              <FileText className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#6a6d70" }} />
              <span className="text-[13px] font-medium" style={{ color: "#6a6d70" }}>Full Preview</span>
            </button>
          </div>
        </aside>

        {/* ── Center: Form Area (white) ── */}
        <div className="flex flex-col min-w-0" style={{ flex: "1 1 0", minHeight: 0, backgroundColor: "#ffffff", overflow: "hidden" }}>

          {/* Form top bar */}
          <div
            className="flex-shrink-0 flex items-center justify-between px-8 py-3 border-b"
            style={{ borderColor: "#e5e5e5", backgroundColor: "#ffffff" }}
          >
            <div>
              <h1 className="text-base font-semibold" style={{ color: "#32363a" }}>
                {STEPS[currentStep].label}
              </h1>
              <p className="text-xs mt-0.5" style={{ color: "#6a6d70" }}>
                Step {currentStep + 1} of {STEPS.length} — {STEPS[currentStep].description}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="gap-1.5 text-xs h-8 border-gray-300 text-gray-600">
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </Button>
              {currentStep < STEPS.length - 1 ? (
                <Button size="sm"
                  onClick={() => setCurrentStep(Math.min(STEPS.length - 1, currentStep + 1))}
                  className="gap-1.5 text-xs h-8 font-medium"
                  style={{ backgroundColor: "#0070f2", color: "white" }}>
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs h-8 font-medium" style={{ backgroundColor: "#00B0C8", color: "white" }}>
                  <Printer className="h-3.5 w-3.5" /> Export SOW
                </Button>
              )}
            </div>
          </div>

          {/* Form content - independently scrollable */}
          <div
            style={{
              flex: "1 1 0",
              minHeight: 0,
              overflowY: "auto",
              overflowX: "hidden",
              backgroundColor: "#f5f6f7",
              scrollbarWidth: "thin",
              scrollbarColor: "#d0d7e0 transparent",
            }}
          >
            <div className="px-8 py-7 max-w-3xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                >
                  <CurrentStepComponent />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom nav */}
          <div
            className="flex-shrink-0 flex items-center justify-between px-8 py-3 border-t"
            style={{ borderColor: "#e5e5e5", backgroundColor: "#ffffff" }}
          >
            <Button variant="outline" size="sm"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="gap-1.5 text-xs h-8 border-gray-300 text-gray-600">
              <ChevronLeft className="h-3.5 w-3.5" /> Previous
            </Button>
            <div className="flex items-center gap-1.5">
              {STEPS.map((_, idx) => (
                <button key={idx} onClick={() => setCurrentStep(idx)}
                  className="rounded-full transition-all duration-150"
                  style={{
                    width: idx === currentStep ? "20px" : "6px",
                    height: "6px",
                    backgroundColor: idx === currentStep ? "#0070f2" : idx < currentStep ? "#0070f2" : "#d0d0d0",
                    opacity: idx < currentStep ? 0.5 : 1,
                  }}
                />
              ))}
            </div>
            {currentStep < STEPS.length - 1 ? (
              <Button size="sm"
                onClick={() => setCurrentStep(Math.min(STEPS.length - 1, currentStep + 1))}
                className="gap-1.5 text-xs h-8 font-medium"
                style={{ backgroundColor: "#0070f2", color: "white" }}>
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs h-8 font-medium" style={{ backgroundColor: "#00B0C8", color: "white" }}>
                <Printer className="h-3.5 w-3.5" /> Export SOW
              </Button>
            )}
          </div>
        </div>

        {/* ── Right: Library Panel ── */}
        <AnimatePresence>
          {showLibrary && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "320px", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="flex-shrink-0 flex flex-col overflow-hidden"
              style={{ borderLeft: "1px solid #e5e5e5", minWidth: 0 }}
            >
              <ProposalLibrary onClose={() => setShowLibrary(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Right: Collapsible Preview (30%) ── */}
        <AnimatePresence>
          {showPreview && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "30%", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="flex-shrink-0 flex flex-col"
              style={{
                backgroundColor: "#f5f6f7",
                borderLeft: "1px solid #e5e5e5",
                minWidth: 0,
                /* Critical: constrain height so the inner div can scroll independently */
                overflow: "hidden",
                height: "100%",
                maxHeight: "100%",
                position: "relative",
              }}
            >
              {/* Preview header - fixed at top */}
              <div
                className="flex-shrink-0 flex items-center justify-between px-4 py-2.5 border-b"
                style={{ borderColor: "#e5e5e5", backgroundColor: "#ffffff" }}
              >
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" style={{ color: "#0070f2" }} />
                  <span className="text-xs font-semibold" style={{ color: "#32363a" }}>Document Preview</span>
                  <span
                    className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
                    style={{ backgroundColor: "#00B0C8", color: "white" }}
                  >
                    Live
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setFullPreviewMode(true)}
                    className="text-[11px] font-medium hover:underline"
                    style={{ color: "#0070f2" }}
                  >
                    Expand
                  </button>
                  <button
                    onClick={() => setShowPreview(false)}
                    className="text-gray-400 hover:text-gray-600"
                    style={{ fontSize: "16px", lineHeight: 1 }}
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Independent scrollable area - only this scrolls, not the page */}
              <div
                style={{
                  flex: "1 1 0",          /* grow but start from 0 height */
                  minHeight: 0,            /* allow shrinking below content size */
                  overflowY: "scroll",     /* always show scrollbar track */
                  overflowX: "hidden",
                  padding: "12px 8px",
                  scrollbarWidth: "thin",
                  scrollbarColor: "#d0d7e0 transparent",
                }}
              >
                {/* Scale the SOW document to fit the 30% panel */}
                <div
                  style={{
                    transform: "scale(0.52)",
                    transformOrigin: "top left",
                    width: "192%",
                    pointerEvents: "none",
                    userSelect: "none",
                  }}
                >
                  <SOWPreview />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
    </>
  );
}
