// Step 1 - Project Information (SAP Horizon Light)
// Design: White cards, gray labels, blue focus, teal accents

import { useRef } from "react";
import { useSOW } from "@/contexts/SOWContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Upload, X, Plus, Trash2, ImageIcon } from "lucide-react";
import { toast } from "sonner";

export default function Step1ProjectInfo() {
  const { data, updateField, addRevision, updateRevision, removeRevision } = useSOW();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please upload an image file (PNG, JPG, SVG, etc.)"); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error("Image too large. Please use an image under 2MB."); return; }
    const reader = new FileReader();
    reader.onload = (ev) => { updateField("clientLogoBase64", ev.target?.result as string); toast.success("Client logo uploaded."); };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    updateField("clientLogoBase64", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fieldClass = "border-gray-300 focus:border-[#0070f2] focus:ring-[#0070f2]/20 bg-white text-sm h-9";
  const labelClass = "text-xs font-semibold text-gray-600 mb-1 block";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1" style={{ color: "#32363a" }}>Project Information</h2>
        <p className="text-sm" style={{ color: "#6a6d70" }}>
          Enter the basic details about the client and project. These will appear on the SOW cover page and throughout the document.
        </p>
      </div>

      {/* Client, Project & CRM ID */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="clientName" className={labelClass}>Client Name <span className="text-red-500">*</span></Label>
          <Input id="clientName" placeholder="e.g. Riverside Foods" value={data.clientName}
            onChange={(e) => updateField("clientName", e.target.value)} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="projectName" className={labelClass}>Project Name <span className="text-red-500">*</span></Label>
          <Input id="projectName" placeholder="e.g. Sales Reports in SAC" value={data.projectName}
            onChange={(e) => updateField("projectName", e.target.value)} className={fieldClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="crmId" className={labelClass}>CRM ID</Label>
          <Input
            id="crmId"
            placeholder="e.g. OPP-2024-001"
            value={data.crmId}
            onChange={(e) => updateField("crmId", e.target.value)}
            className={fieldClass}
          />
        </div>
        <div />
      </div>

      {/* Client Logo */}
      <div>
        <Label className={labelClass}>Client Logo</Label>
        <p className="text-xs text-gray-400 mb-2">Upload the client logo to display on the SOW cover page. PNG, JPG, or SVG, max 2MB.</p>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" id="client-logo-input" />
        {data.clientLogoBase64 ? (
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg bg-white">
            <div className="flex items-center justify-center rounded border border-gray-200 bg-gray-50" style={{ width: "120px", height: "52px", flexShrink: 0 }}>
              <img src={data.clientLogoBase64} alt="Client logo" style={{ maxWidth: "110px", maxHeight: "44px", objectFit: "contain" }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700">Logo uploaded</p>
              <p className="text-xs text-gray-400">Will appear on the SOW cover page</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}
                className="border-gray-300 text-gray-600 hover:bg-gray-50 gap-1.5 text-xs h-8">
                <Upload className="h-3 w-3" /> Replace
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={handleRemoveLogo}
                className="text-gray-400 hover:text-red-500 gap-1.5 text-xs h-8">
                <X className="h-3 w-3" /> Remove
              </Button>
            </div>
          </div>
        ) : (
          <label htmlFor="client-logo-input"
            className="flex flex-col items-center justify-center gap-2 p-5 border-2 border-dashed border-gray-200 rounded-lg bg-white cursor-pointer hover:border-[#0070f2]/40 hover:bg-blue-50/30 transition-colors">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-50">
              <ImageIcon className="h-5 w-5" style={{ color: "#0070f2" }} />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Click to upload client logo</p>
              <p className="text-xs text-gray-400">PNG, JPG, SVG - max 2MB</p>
            </div>
          </label>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="msaDate" className={labelClass}>MSA Date</Label>
          <Input
            id="msaDate"
            type="date"
            value={data.msaDate}
            onChange={(e) => {
              const val = e.target.value;
              if (val) {
                const d = new Date(val + 'T00:00:00');
                const formatted = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                updateField('msaDate', formatted);
              } else {
                updateField('msaDate', '');
              }
            }}
            className={fieldClass}
          />
          {data.msaDate && <p className="text-[10px] mt-1" style={{ color: '#6a6d70' }}>{data.msaDate}</p>}
        </div>
        <div>
          <Label htmlFor="sowEffectiveDate" className={labelClass}>SOW Effective Date</Label>
          <Input
            id="sowEffectiveDate"
            type="date"
            value={data.sowEffectiveDate}
            onChange={(e) => {
              const val = e.target.value;
              if (val) {
                const d = new Date(val + 'T00:00:00');
                const formatted = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                updateField('sowEffectiveDate', formatted);
              } else {
                updateField('sowEffectiveDate', '');
              }
            }}
            className={fieldClass}
          />
          {data.sowEffectiveDate && <p className="text-[10px] mt-1" style={{ color: '#6a6d70' }}>{data.sowEffectiveDate}</p>}
        </div>
      </div>

      {/* Consultant Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="consultantName" className={labelClass}>Consultant Company</Label>
          <Input id="consultantName" value={data.consultantName}
            onChange={(e) => updateField("consultantName", e.target.value)} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="currency" className={labelClass}>Currency</Label>
          <Select value={data.currency} onValueChange={(val) => updateField("currency", val as "CAD" | "USD")}>
            <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="consultantRepName" className={labelClass}>Representative Name</Label>
          <Input id="consultantRepName" value={data.consultantRepName}
            onChange={(e) => updateField("consultantRepName", e.target.value)} className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="consultantRepTitle" className={labelClass}>Representative Title</Label>
          <Input id="consultantRepTitle" value={data.consultantRepTitle}
            onChange={(e) => updateField("consultantRepTitle", e.target.value)} className={fieldClass} />
        </div>
      </div>

      {/* Version & Revision History */}
      <div>
        <Label htmlFor="sowVersion" className={labelClass}>SOW Version</Label>
        <Input id="sowVersion" placeholder="e.g. 1.00" value={data.sowVersion}
          onChange={(e) => updateField("sowVersion", e.target.value)} className={`${fieldClass} max-w-[120px]`} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label className={labelClass}>Revision History</Label>
          <Button type="button" variant="outline" size="sm" onClick={addRevision}
            className="border-gray-300 text-gray-600 hover:bg-gray-50 gap-1.5 text-xs h-7">
            <Plus className="h-3 w-3" /> Add Revision
          </Button>
        </div>
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
          <div className="grid text-xs font-semibold text-white px-3 py-2"
            style={{ backgroundColor: "#1B3A6B", gridTemplateColumns: "80px 110px 1fr 1fr 32px", gap: "8px" }}>
            <span>Version</span><span>Date</span><span>Author</span><span>Description</span><span />
          </div>
          {data.revisionHistory.map((rev, idx) => (
            <div key={rev.id} className="grid items-center px-3 py-2 gap-2 border-t border-gray-100"
              style={{ gridTemplateColumns: "80px 110px 1fr 1fr 32px", backgroundColor: idx % 2 === 0 ? "white" : "#fafafa" }}>
              <Input value={rev.version} onChange={(e) => updateRevision(rev.id, { version: e.target.value })}
                placeholder="1.00" className="h-7 text-xs border-gray-200 px-2" />
              <Input value={rev.date} onChange={(e) => updateRevision(rev.id, { date: e.target.value })}
                placeholder="MM/DD/YYYY" className="h-7 text-xs border-gray-200 px-2" />
              <Input value={rev.author} onChange={(e) => updateRevision(rev.id, { author: e.target.value })}
                placeholder="Author" className="h-7 text-xs border-gray-200 px-2" />
              <Input value={rev.description} onChange={(e) => updateRevision(rev.id, { description: e.target.value })}
                placeholder="e.g. Initial version" className="h-7 text-xs border-gray-200 px-2" />
              {data.revisionHistory.length > 1 ? (
                <Button type="button" variant="ghost" size="icon" onClick={() => removeRevision(rev.id)}
                  className="h-7 w-7 text-gray-400 hover:text-red-500">
                  <Trash2 className="h-3 w-3" />
                </Button>
              ) : <div className="w-7" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
