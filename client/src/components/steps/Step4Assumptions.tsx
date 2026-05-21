// Step 4 - Assumptions only (Timeline moved to Step 5)
// Design: SAP-inspired - Navy #1B3A6B + Teal #00B0C8

import { useSOW } from "@/contexts/SOWContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import AIEnrichButton from "@/components/AIEnrichButton";

export default function Step4Assumptions() {
  const {
    data,
    addAssumption,
    updateAssumption,
    removeAssumption,
  } = useSOW();

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-semibold text-[#1B3A6B] mb-1">Assumptions</h2>
        <p className="text-sm text-muted-foreground">
          Define the conditions that must be met for successful delivery. Use{" "}
          <span className="text-[#00B0C8] font-medium">Enrich with AI</span> to generate
          professional assumption descriptions from the title alone.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="sap-section-label">Assumption List</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addAssumption}
            className="border-[#00B0C8] text-[#00B0C8] hover:bg-[#00B0C8]/10 gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Assumption
          </Button>
        </div>

        <div className="space-y-3">
          {data.assumptions.map((item, idx) => (
            <div
              key={item.id}
              className="border border-border rounded-lg p-4 bg-white space-y-3"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold"
                  style={{ backgroundColor: "#1B3A6B" }}
                >
                  {idx + 1}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-[#1B3A6B]">Assumption Title</Label>
                    <Input
                      placeholder="e.g. System Access"
                      value={item.title}
                      onChange={(e) => updateAssumption(item.id, { title: e.target.value })}
                      className="border-border focus:border-[#00B0C8] text-sm font-medium"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-medium text-[#1B3A6B]">Description</Label>
                      <AIEnrichButton
                        section="assumption"
                        currentText={item.description}
                        itemTitle={item.title}
                        onEnriched={(text) => updateAssumption(item.id, { description: text })}
                        label="Enrich with AI"
                      />
                    </div>
                    <Textarea
                      placeholder="Describe the assumption and its impact on the project if not met..."
                      value={item.description}
                      onChange={(e) => updateAssumption(item.id, { description: e.target.value })}
                      className="min-h-[80px] border-border focus:border-[#00B0C8] text-sm resize-none"
                    />
                  </div>
                </div>
                {data.assumptions.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeAssumption(item.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive flex-shrink-0 mt-0.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
