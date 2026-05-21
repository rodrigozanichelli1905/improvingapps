import { useSOW } from "@/contexts/SOWContext";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { enrichOverview } from "@/lib/anthropic";
import { toast } from "sonner";
import { useState } from "react";
import { Sparkles, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Step2Overview() {
  const { data, updateField } = useSOW();
  const [justDone, setJustDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEnrich = async () => {
    setIsLoading(true);
    try {
      const enrichedText = await enrichOverview(data.projectOverview, data.clientName, data.projectName);
      updateField("projectOverview", enrichedText);
      setJustDone(true);
      toast.success("Overview enriched by AI", { description: "Review the suggestion and adjust as needed.", duration: 3000 });
      setTimeout(() => setJustDone(false), 2500);
    } catch (err: any) {
      toast.error("AI enrichment failed", { description: err.message || "Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const color = justDone ? "#16a34a" : "#0070f2";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1" style={{ color: "#32363a" }}>Project Overview</h2>
        <p className="text-sm" style={{ color: "#6a6d70" }}>
          Provide a concise description of the customer goals and what this engagement aims to achieve.
          Use <span style={{ color: "#0070f2" }} className="font-medium">Enrich with AI</span> to generate
          a professional overview from the client and project names.
        </p>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="projectOverview" className="text-xs font-semibold text-gray-600">
            Overview Description <span className="text-red-500">*</span>
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleEnrich}
            disabled={isLoading}
            className="gap-1.5 font-medium transition-all duration-150 hover:bg-blue-50"
            style={{ color, fontSize: "11px", height: "26px", paddingLeft: "8px", paddingRight: "8px" }}
          >
            {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : justDone ? <Check className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
            {isLoading ? "Enriching..." : justDone ? "Done!" : "Enrich with AI"}
          </Button>
        </div>
        <Textarea
          id="projectOverview"
          placeholder="Describe what the customer is looking to achieve, the business problem being solved, and the overall goal of this engagement..."
          value={data.projectOverview}
          onChange={(e) => updateField("projectOverview", e.target.value)}
          className="min-h-[180px] border-gray-200 focus:border-[#0070f2] focus:ring-[#0070f2]/20 resize-none text-sm bg-white"
        />
        <p className="text-xs" style={{ color: "#6a6d70" }}>
          Tip: Fill in the Client Name and Project Name in Step 1 first for better AI results.
        </p>
      </div>
    </div>
  );
}
