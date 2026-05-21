// AI Enrich Button - calls Anthropic API directly (no tRPC)
import { useState } from "react";
import { Sparkles, Loader2, Check, ChevronDown } from "lucide-react";
import { enrichText } from "@/lib/anthropic";
import { toast } from "sonner";
import { useSOW } from "@/contexts/SOWContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type DetailLevel = "brief" | "standard" | "detailed";

const DETAIL_LABELS: Record<DetailLevel, string> = {
  brief: "Brief",
  standard: "Standard",
  detailed: "Detailed",
};

const DETAIL_DESCRIPTIONS: Record<DetailLevel, string> = {
  brief: "1-2 concise sentences",
  standard: "1-2 focused paragraphs",
  detailed: "2-3 comprehensive paragraphs",
};

interface AIEnrichButtonProps {
  section: "scope" | "assumption" | "customerActivity";
  currentText: string;
  itemTitle?: string;
  onEnriched: (text: string) => void;
  label?: string;
}

export default function AIEnrichButton({
  section,
  currentText,
  itemTitle,
  onEnriched,
  label = "Enrich with AI",
}: AIEnrichButtonProps) {
  const { data } = useSOW();
  const [justDone, setJustDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [detailLevel, setDetailLevel] = useState<DetailLevel>("standard");

  const handleEnrich = async () => {
    setIsLoading(true);
    try {
      const enrichedText = await enrichText(section, currentText.trim(), {
        clientName: data.clientName,
        projectName: data.projectName,
        projectOverview: data.projectOverview,
        itemTitle,
        detailLevel,
      });
      onEnriched(enrichedText);
      setJustDone(true);
      toast.success(`Text enriched (${DETAIL_LABELS[detailLevel]})`, {
        description: "Review the suggestion and adjust as needed.",
        duration: 3000,
      });
      setTimeout(() => setJustDone(false), 2500);
    } catch (err: any) {
      toast.error("AI enrichment failed", { description: err.message || "Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const baseColor = justDone ? "#16a34a" : "#0070f2";

  return (
    <div className="flex items-center gap-0">
      <button
        type="button"
        onClick={handleEnrich}
        disabled={isLoading}
        className="flex items-center gap-1 px-2 py-1 rounded-l text-[11px] font-medium transition-all duration-150 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed border border-r-0 border-gray-200"
        style={{ color: baseColor, height: "26px" }}
        title={`Enrich with AI - ${DETAIL_DESCRIPTIONS[detailLevel]}`}
      >
        {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : justDone ? <Check className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
        {isLoading ? "Enriching..." : justDone ? "Done!" : label}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={isLoading}
            className="flex items-center px-1.5 rounded-r border border-gray-200 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ height: "26px", color: "#6a6d70" }}
          >
            <span className="text-[9px] font-medium mr-0.5" style={{ color: baseColor }}>
              {DETAIL_LABELS[detailLevel][0]}
            </span>
            <ChevronDown className="h-2.5 w-2.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {(["brief", "standard", "detailed"] as DetailLevel[]).map((level) => (
            <DropdownMenuItem key={level} onClick={() => setDetailLevel(level)} className="flex items-start gap-2 py-2">
              <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: level === detailLevel ? "#0070f2" : "#e5e5e5" }} />
              <div>
                <p className="text-xs font-semibold" style={{ color: level === detailLevel ? "#0070f2" : "#32363a" }}>{DETAIL_LABELS[level]}</p>
                <p className="text-[10px]" style={{ color: "#6a6d70" }}>{DETAIL_DESCRIPTIONS[level]}</p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
