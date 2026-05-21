// Step 6 - Customer Responsibilities (with AI enrichment on all fields)
// Design: SAP-inspired - Navy #1B3A6B + Teal #00B0C8

import { useSOW } from "@/contexts/SOWContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import AIEnrichButton from "@/components/AIEnrichButton";

export default function Step6CustomerActivities() {
  const {
    data,
    addCustomerActivity,
    updateCustomerActivity,
    removeCustomerActivity,
    addActivityItem,
    updateActivityItem,
    removeActivityItem,
  } = useSOW();

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-xl font-semibold text-[#1B3A6B] mb-1">Customer Responsibilities</h2>
        <p className="text-sm text-muted-foreground">
          Define the activities the customer must fulfill. Use{" "}
          <span className="text-[#00B0C8] font-medium">AI</span> on any item to generate a
          professional, concise responsibility statement.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="sap-section-label">Responsibility Categories</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCustomerActivity}
            className="border-[#00B0C8] text-[#00B0C8] hover:bg-[#00B0C8]/10 gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Category
          </Button>
        </div>

        <div className="space-y-4">
          {data.customerActivities.map((cat, catIdx) => (
            <div
              key={cat.id}
              className="border border-border rounded-lg p-4 bg-white space-y-3"
            >
              {/* Category header */}
              <div className="flex items-start gap-2">
                <div
                  className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold"
                  style={{ backgroundColor: "#00B0C8" }}
                >
                  {catIdx + 1}
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-[#1B3A6B]">Category Name</Label>
                    <AIEnrichButton
                      section="customerActivity"
                      currentText={cat.category}
                      itemTitle="Customer Responsibility Category"
                      onEnriched={(text) => updateCustomerActivity(cat.id, { category: text })}
                      label="Enrich with AI"
                    />
                  </div>
                  <Input
                    placeholder="e.g. Customer Project Management"
                    value={cat.category}
                    onChange={(e) => updateCustomerActivity(cat.id, { category: e.target.value })}
                    className="border-border focus:border-[#00B0C8] text-sm font-semibold text-[#00B0C8]"
                  />
                </div>
                {data.customerActivities.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCustomerActivity(cat.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive flex-shrink-0 mt-4"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              {/* Activity items */}
              <div className="space-y-2 pl-8">
                <Label className="text-xs font-medium text-muted-foreground">Activity Items</Label>
                {cat.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-[#1B3A6B] font-bold text-sm flex-shrink-0">•</span>
                    <Input
                      placeholder="Describe the customer activity..."
                      value={item}
                      onChange={(e) => updateActivityItem(cat.id, idx, e.target.value)}
                      className="border-border focus:border-[#00B0C8] text-sm flex-1"
                    />
                    <AIEnrichButton
                      section="customerActivity"
                      currentText={item}
                      itemTitle={cat.category}
                      onEnriched={(text) => updateActivityItem(cat.id, idx, text)}
                      label="AI"
                    />
                    {cat.items.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeActivityItem(cat.id, idx)}
                        className="h-7 w-7 text-muted-foreground hover:text-destructive flex-shrink-0"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => addActivityItem(cat.id)}
                  className="text-[#00B0C8] hover:bg-[#00B0C8]/10 gap-1.5 h-7 text-xs pl-2"
                >
                  <Plus className="h-3 w-3" />
                  Add item
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
