// Step 3 - Scope and Deliverables (SAP Horizon Light)
// Out of Scope items now have title + description, matching deliverable card style

import { useSOW } from "@/contexts/SOWContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Ban } from "lucide-react";
import { SCOPE_LABELS } from "@/lib/sowTypes";
import AIEnrichButton from "@/components/AIEnrichButton";

export default function Step3Scope() {
  const {
    data,
    addScopeItem,
    updateScopeItem,
    removeScopeItem,
    addOutOfScope,
    updateOutOfScope,
    removeOutOfScope,
  } = useSOW();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold mb-1" style={{ color: "#32363a" }}>Scope and Deliverables</h2>
        <p className="text-sm" style={{ color: "#6a6d70" }}>
          Define the workstreams and deliverables. Use{" "}
          <span style={{ color: "#0070f2" }} className="font-medium">Enrich with AI</span> to generate
          professional descriptions from the deliverable title and project context.
        </p>
      </div>

      {/* ── Deliverables ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="sap-section-label">Deliverables / Workstreams</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addScopeItem}
            className="border-gray-300 text-gray-600 hover:bg-gray-50 gap-1.5 h-8"
          >
            <Plus className="h-3.5 w-3.5" /> Add Deliverable
          </Button>
        </div>

        <div className="space-y-3">
          {data.scopeItems.map((item, index) => (
            <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center justify-center w-7 h-7 rounded text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: "#00B0C8" }}
                  >
                    {SCOPE_LABELS[index] || String.fromCharCode(65 + index)}
                  </span>
                  <span className="text-sm font-medium" style={{ color: "#6a6d70" }}>Deliverable {index + 1}</span>
                </div>
                {data.scopeItems.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeScopeItem(item.id)}
                    className="h-7 w-7 text-gray-400 hover:text-red-500 flex-shrink-0">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-600">Deliverable Title</Label>
                <Input
                  placeholder="e.g. Data Models in SAP Datasphere"
                  value={item.title}
                  onChange={(e) => updateScopeItem(item.id, { title: e.target.value })}
                  className="border-gray-200 focus:border-[#0070f2] text-sm bg-white h-9"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-gray-600">Description</Label>
                  <AIEnrichButton
                    section="scope"
                    currentText={item.description}
                    itemTitle={item.title}
                    onEnriched={(text) => updateScopeItem(item.id, { description: text })}
                    label="Enrich with AI"
                  />
                </div>
                <Textarea
                  placeholder="Describe the workstream activities, what will be delivered, and how it will be implemented..."
                  value={item.description}
                  onChange={(e) => updateScopeItem(item.id, { description: e.target.value })}
                  className="min-h-[100px] border-gray-200 focus:border-[#0070f2] text-sm resize-none bg-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Items Out of Scope ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="sap-section-label">Items Out of Scope</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addOutOfScope}
            className="border-gray-300 text-gray-600 hover:bg-gray-50 gap-1.5 h-8"
          >
            <Plus className="h-3.5 w-3.5" /> Add Item
          </Button>
        </div>

        <div className="space-y-3">
          {data.outOfScope.map((item, index) => (
            <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-white space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center justify-center w-7 h-7 rounded flex-shrink-0"
                    style={{ backgroundColor: "#fff0f0", border: "1px solid #fecaca" }}
                  >
                    <Ban className="h-3.5 w-3.5" style={{ color: "#dc2626" }} />
                  </span>
                  <span className="text-sm font-medium" style={{ color: "#6a6d70" }}>Out of Scope {index + 1}</span>
                </div>
                {data.outOfScope.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeOutOfScope(item.id)}
                    className="h-7 w-7 text-gray-400 hover:text-red-500 flex-shrink-0">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-600">Item Title</Label>
                <Input
                  placeholder="e.g. Additional Data Sources"
                  value={item.title}
                  onChange={(e) => updateOutOfScope(item.id, { title: e.target.value })}
                  className="border-gray-200 focus:border-[#0070f2] text-sm bg-white h-9"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-gray-600">Supporting Description</Label>
                  <AIEnrichButton
                    section="scope"
                    currentText={item.description}
                    itemTitle={item.title || "Out of Scope Item"}
                    onEnriched={(text) => updateOutOfScope(item.id, { description: text })}
                    label="Enrich with AI"
                  />
                </div>
                <Textarea
                  placeholder="Briefly explain why this item is excluded and any boundary conditions..."
                  value={item.description}
                  onChange={(e) => updateOutOfScope(item.id, { description: e.target.value })}
                  className="min-h-[70px] border-gray-200 focus:border-[#0070f2] text-sm resize-none bg-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
