// Proposal Library Panel
// Lists all saved SOW proposals with actions: load, save, duplicate, delete, rename

import { useState, useEffect, useCallback } from "react";
import { useSOW } from "@/contexts/SOWContext";
import {
  SavedProposal,
  loadAllProposals,
  saveProposal,
  saveAsNewVersion,
  duplicateProposal,
  deleteProposal,
  renameProposal,
  formatRelativeDate,
  getStorageUsageKB,
} from "@/lib/proposalStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FolderOpen,
  Save,
  Copy,
  Trash2,
  Pencil,
  Check,
  X,
  Plus,
  GitBranch,
  Clock,
  FileText,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface ProposalLibraryProps {
  onClose?: () => void;
}

export default function ProposalLibrary({ onClose }: ProposalLibraryProps) {
  const { data, currentProposalId, setCurrentProposalId, loadProposal, resetData } = useSOW();
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [storageKB, setStorageKB] = useState(0);

  const refresh = useCallback(() => {
    setProposals(loadAllProposals());
    setStorageKB(getStorageUsageKB());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Save current work
  const handleSave = () => {
    const saved = saveProposal(data, currentProposalId || undefined);
    setCurrentProposalId(saved.id);
    refresh();
    toast.success("Proposal saved!", { description: saved.name, duration: 3000 });
  };

  // Save as new version
  const handleSaveNewVersion = () => {
    const saved = saveAsNewVersion(data);
    setCurrentProposalId(saved.id);
    refresh();
    toast.success(`Saved as version ${saved.sowVersion}`, { description: saved.name, duration: 3000 });
  };

  // Load a proposal
  const handleLoad = (proposal: SavedProposal) => {
    if (currentProposalId !== proposal.id) {
      if (!window.confirm("Load this proposal? Any unsaved changes to the current proposal will be lost.")) return;
    }
    loadProposal(proposal.data, proposal.id);
    toast.success("Proposal loaded", { description: proposal.name, duration: 2000 });
    onClose?.();
  };

  // New blank proposal
  const handleNew = () => {
    if (!window.confirm("Start a new blank proposal? Any unsaved changes will be lost.")) return;
    resetData();
    setCurrentProposalId(null);
    onClose?.();
    toast.success("New proposal started");
  };

  // Duplicate
  const handleDuplicate = (id: string) => {
    const duped = duplicateProposal(id);
    if (duped) {
      refresh();
      toast.success("Proposal duplicated", { description: duped.name, duration: 3000 });
    }
  };

  // Delete
  const handleDelete = (id: string) => {
    deleteProposal(id);
    if (currentProposalId === id) setCurrentProposalId(null);
    setConfirmDeleteId(null);
    refresh();
    toast.success("Proposal deleted");
  };

  // Rename
  const startRename = (proposal: SavedProposal) => {
    setEditingId(proposal.id);
    setEditingName(proposal.name);
  };

  const confirmRename = (id: string) => {
    if (editingName.trim()) {
      renameProposal(id, editingName.trim());
      refresh();
    }
    setEditingId(null);
  };

  const cancelRename = () => setEditingId(null);

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "#ffffff" }}>
      {/* Header */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-b"
        style={{ borderColor: "#e5e5e5", backgroundColor: "#f5f6f7" }}
      >
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4" style={{ color: "#0070f2" }} />
          <span className="text-sm font-semibold" style={{ color: "#32363a" }}>Proposal Library</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: "#e8f1fd", color: "#0070f2" }}
          >
            {proposals.length}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px]" style={{ color: "#6a6d70" }}>{storageKB} KB used</span>
          {onClose && (
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 ml-1" style={{ fontSize: "16px", lineHeight: 1 }}>×</button>
          )}
        </div>
      </div>

      {/* Current proposal status + save actions */}
      <div
        className="flex-shrink-0 px-4 py-3 border-b space-y-2"
        style={{ borderColor: "#e5e5e5", backgroundColor: "#fafafa" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold" style={{ color: "#32363a" }}>
              {currentProposalId
                ? proposals.find((p) => p.id === currentProposalId)?.name || "Current Proposal"
                : "Unsaved Proposal"}
            </p>
            <p className="text-[10px]" style={{ color: "#6a6d70" }}>
              {data.clientName || "No client"} {data.projectName ? `- ${data.projectName}` : ""}
              {data.sowVersion ? ` (v${data.sowVersion})` : ""}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              onClick={handleSave}
              className="gap-1.5 text-xs h-7 font-medium"
              style={{ backgroundColor: "#0070f2", color: "white" }}
            >
              <Save className="h-3 w-3" />
              {currentProposalId ? "Save" : "Save New"}
            </Button>
            {currentProposalId && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleSaveNewVersion}
                className="gap-1.5 text-xs h-7 border-gray-300 text-gray-600 hover:bg-gray-50"
                title="Save as a new version (increments version number)"
              >
                <GitBranch className="h-3 w-3" />
                New Version
              </Button>
            )}
          </div>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleNew}
          className="w-full gap-1.5 text-xs h-7 border border-dashed border-gray-300 text-gray-500 hover:bg-gray-50 hover:text-gray-700"
        >
          <Plus className="h-3 w-3" />
          New Blank Proposal
        </Button>
      </div>

      {/* Proposals list */}
      <div className="flex-1 overflow-y-auto">
        {proposals.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#e8f1fd" }}
            >
              <FileText className="h-6 w-6" style={{ color: "#0070f2" }} />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: "#32363a" }}>No saved proposals yet</p>
              <p className="text-xs mt-1" style={{ color: "#6a6d70" }}>
                Click "Save New" above to save your current work
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "#e5e5e5" }}>
            {proposals.map((proposal) => {
              const isActive = proposal.id === currentProposalId;
              const isConfirmingDelete = confirmDeleteId === proposal.id;
              const isEditing = editingId === proposal.id;

              return (
                <div
                  key={proposal.id}
                  className="px-4 py-3 hover:bg-gray-50 transition-colors group"
                  style={{
                    backgroundColor: isActive ? "#f0f7ff" : undefined,
                    borderLeft: isActive ? "3px solid #0070f2" : "3px solid transparent",
                  }}
                >
                  {/* Proposal name */}
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 mb-1">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") confirmRename(proposal.id);
                          if (e.key === "Escape") cancelRename();
                        }}
                        className="h-7 text-xs border-gray-300 flex-1"
                        autoFocus
                      />
                      <button onClick={() => confirmRename(proposal.id)} className="text-green-600 hover:text-green-700">
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={cancelRename} className="text-gray-400 hover:text-gray-600">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p
                            className="text-xs font-semibold truncate"
                            style={{ color: isActive ? "#0070f2" : "#32363a" }}
                          >
                            {proposal.name}
                          </p>
                          {isActive && (
                            <span
                              className="text-[9px] px-1 py-0.5 rounded font-semibold flex-shrink-0"
                              style={{ backgroundColor: "#0070f2", color: "white" }}
                            >
                              Active
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {proposal.crmId && (
                            <span className="text-[10px]" style={{ color: "#6a6d70" }}>
                              {proposal.crmId}
                            </span>
                          )}
                          <span className="text-[10px] flex items-center gap-0.5" style={{ color: "#6a6d70" }}>
                            <Clock className="h-2.5 w-2.5" />
                            {formatRelativeDate(proposal.updatedAt)}
                          </span>
                          {proposal.sowVersion && (
                            <span
                              className="text-[9px] px-1 py-0.5 rounded font-medium"
                              style={{ backgroundColor: "#f0f4f8", color: "#6a6d70" }}
                            >
                              v{proposal.sowVersion}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        {!isActive && (
                          <button
                            onClick={() => handleLoad(proposal)}
                            className="p-1 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600"
                            title="Load this proposal"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => startRename(proposal)}
                          className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
                          title="Rename"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(proposal.id)}
                          className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
                          title="Duplicate"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(proposal.id)}
                          className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Load button (always visible for non-active) */}
                  {!isActive && !isEditing && !isConfirmingDelete && (
                    <button
                      onClick={() => handleLoad(proposal)}
                      className="mt-1.5 w-full text-left text-[10px] font-medium hover:underline"
                      style={{ color: "#0070f2" }}
                    >
                      Open proposal
                    </button>
                  )}

                  {/* Delete confirmation */}
                  {isConfirmingDelete && (
                    <div
                      className="mt-2 p-2 rounded border flex items-center gap-2"
                      style={{ backgroundColor: "#fff5f5", borderColor: "#fecaca" }}
                    >
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#dc2626" }} />
                      <span className="text-[10px] flex-1" style={{ color: "#dc2626" }}>
                        Delete permanently?
                      </span>
                      <button
                        onClick={() => handleDelete(proposal.id)}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded"
                        style={{ backgroundColor: "#dc2626", color: "white" }}
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[10px] text-gray-500 hover:text-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
