// Step 6 - Resources & Investment
// Design: Corporate Modernism - Navy #1B3A6B + Teal #00B0C8

import { useSOW } from "@/contexts/SOWContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import {
  SENIORITY_LEVELS,
  SeniorityLevel,
  calculateResourceFee,
  calculateTotalFees,
  calculateTotalHours,
  formatCurrency,
} from "@/lib/sowTypes";

export default function Step6Resources() {
  const {
    data,
    addResource,
    updateResource,
    removeResource,
    addNote,
    updateNote,
    removeNote,
  } = useSOW();

  const totalHours = calculateTotalHours(data.resources);
  const totalFees = calculateTotalFees(data.resources);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#1B3A6B] mb-1">Resources &amp; Investment</h2>
        <p className="text-sm text-muted-foreground">
          Define the resources, their seniority levels, technologies, hours, and rates. The estimated labor fees are calculated automatically.
        </p>
      </div>

      {/* Resources Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#1B3A6B]">Resource Allocation</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addResource}
            className="border-[#00B0C8] text-[#00B0C8] hover:bg-[#00B0C8]/10 gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Resource
          </Button>
        </div>

        <div className="space-y-3">
          {data.resources.map((resource, index) => (
            <div
              key={resource.id}
              className="border border-border rounded-lg p-4 bg-white space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1B3A6B] uppercase tracking-wide">
                  Resource {index + 1}
                </span>
                {data.resources.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeResource(resource.id)}
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#1B3A6B]">Role / Service</Label>
                  <Input
                    placeholder="e.g. BTP/BDC Principal"
                    value={resource.role}
                    onChange={(e) => updateResource(resource.id, { role: e.target.value })}
                    className="border-border focus:border-[#00B0C8] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#1B3A6B]">Technology / Skill</Label>
                  <Input
                    placeholder="e.g. SAP BTP, SAC, Datasphere"
                    value={resource.technology}
                    onChange={(e) => updateResource(resource.id, { technology: e.target.value })}
                    className="border-border focus:border-[#00B0C8] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#1B3A6B]">Seniority Level</Label>
                  <Select
                    value={resource.seniorityLevel}
                    onValueChange={(val) =>
                      updateResource(resource.id, { seniorityLevel: val as SeniorityLevel })
                    }
                  >
                    <SelectTrigger className="border-border focus:border-[#00B0C8] text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SENIORITY_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#1B3A6B]">Estimated Hours</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={resource.estimatedHours || ""}
                    onChange={(e) =>
                      updateResource(resource.id, { estimatedHours: Number(e.target.value) || 0 })
                    }
                    className="border-border focus:border-[#00B0C8] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#1B3A6B]">Regular Rate ({data.currency}/hr)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={resource.regularRate || ""}
                    onChange={(e) =>
                      updateResource(resource.id, { regularRate: Number(e.target.value) || 0 })
                    }
                    className="border-border focus:border-[#00B0C8] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#1B3A6B]">Special Rate ({data.currency}/hr)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={resource.specialRate || ""}
                    onChange={(e) =>
                      updateResource(resource.id, { specialRate: Number(e.target.value) || 0 })
                    }
                    className="border-border focus:border-[#00B0C8] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">Estimated Fee</Label>
                  <div className="h-9 px-3 flex items-center rounded-md border border-border bg-muted/50 text-sm font-semibold text-[#1B3A6B]">
                    {formatCurrency(calculateResourceFee(resource), data.currency)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Totals Summary */}
        <div className="rounded-lg border border-[#1B3A6B]/20 bg-[#1B3A6B]/5 p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1B3A6B]">Total Estimated Hours</p>
              <p className="text-2xl font-bold text-[#1B3A6B]">{totalHours}</p>
            </div>
            <div className="h-10 w-px bg-[#1B3A6B]/20" />
            <div className="space-y-1 text-right">
              <p className="text-sm font-semibold text-[#1B3A6B]">Total Estimated Value</p>
              <p className="text-2xl font-bold text-[#00B0C8]">
                {formatCurrency(totalFees, data.currency)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Notes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#1B3A6B]">Additional Notes</h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addNote}
            className="text-[#00B0C8] hover:bg-[#00B0C8]/10 gap-1.5 text-xs"
          >
            <Plus className="h-3 w-3" />
            Add note
          </Button>
        </div>
        <div className="space-y-2">
          {data.additionalNotes.map((note, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-[#1B3A6B] font-bold text-sm flex-shrink-0">•</span>
              <Input
                value={note}
                onChange={(e) => updateNote(idx, e.target.value)}
                className="border-border focus:border-[#00B0C8] text-sm flex-1"
              />
              {data.additionalNotes.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeNote(idx)}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive flex-shrink-0"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
