// Proposal Library - localStorage persistence service
// Manages saving, loading, versioning, and deleting SOW documents

import { SOWData, defaultSOWData } from "./sowTypes";

const STORAGE_KEY = "sow_proposals_v1";
const DRAFT_KEY = "sow_draft_v1";

export interface SavedProposal {
  id: string;
  name: string;                 // Display name (e.g. "Riverside Foods - SAC Reports")
  clientName: string;
  projectName: string;
  crmId: string;
  sowVersion: string;
  createdAt: string;            // ISO date string
  updatedAt: string;            // ISO date string
  data: SOWData;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function generateId(): string {
  return `sow_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function buildName(data: SOWData): string {
  const client = data.clientName || "Unnamed Client";
  const project = data.projectName || "Unnamed Project";
  const version = data.sowVersion ? ` v${data.sowVersion}` : "";
  return `${client} - ${project}${version}`;
}

function now(): string {
  return new Date().toISOString();
}

// ── Load all proposals ────────────────────────────────────────────────────────

export function loadAllProposals(): SavedProposal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedProposal[];
  } catch {
    return [];
  }
}

function saveAllProposals(proposals: SavedProposal[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(proposals));
  } catch (e) {
    console.warn("[ProposalStorage] Failed to save proposals:", e);
  }
}

// ── Save / update a proposal ──────────────────────────────────────────────────

export function saveProposal(data: SOWData, existingId?: string): SavedProposal {
  const proposals = loadAllProposals();
  const timestamp = now();

  if (existingId) {
    // Update existing
    const idx = proposals.findIndex((p) => p.id === existingId);
    if (idx !== -1) {
      const updated: SavedProposal = {
        ...proposals[idx],
        name: buildName(data),
        clientName: data.clientName,
        projectName: data.projectName,
        crmId: data.crmId,
        sowVersion: data.sowVersion,
        updatedAt: timestamp,
        data,
      };
      proposals[idx] = updated;
      saveAllProposals(proposals);
      return updated;
    }
  }

  // Create new
  const newProposal: SavedProposal = {
    id: generateId(),
    name: buildName(data),
    clientName: data.clientName,
    projectName: data.projectName,
    crmId: data.crmId,
    sowVersion: data.sowVersion,
    createdAt: timestamp,
    updatedAt: timestamp,
    data,
  };
  proposals.unshift(newProposal); // newest first
  saveAllProposals(proposals);
  return newProposal;
}

// ── Save as new version (duplicate with incremented version) ──────────────────

export function saveAsNewVersion(data: SOWData): SavedProposal {
  // Increment version number
  const currentVersion = data.sowVersion || "1.00";
  const versionNum = parseFloat(currentVersion);
  const newVersion = isNaN(versionNum)
    ? currentVersion + ".1"
    : (Math.round((versionNum + 0.01) * 100) / 100).toFixed(2);

  const newData: SOWData = {
    ...data,
    sowVersion: newVersion,
    revisionHistory: [
      ...data.revisionHistory,
      {
        id: `rev_${Date.now()}`,
        version: newVersion,
        date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" }),
        author: data.consultantRepName || "",
        description: "New version",
      },
    ],
  };

  return saveProposal(newData);
}

// ── Duplicate a proposal ──────────────────────────────────────────────────────

export function duplicateProposal(id: string): SavedProposal | null {
  const proposals = loadAllProposals();
  const source = proposals.find((p) => p.id === id);
  if (!source) return null;

  const newData: SOWData = {
    ...source.data,
    projectName: `${source.data.projectName} (Copy)`,
    sowVersion: "1.00",
    revisionHistory: [
      {
        id: `rev_${Date.now()}`,
        version: "1.00",
        date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" }),
        author: source.data.consultantRepName || "",
        description: "Duplicated from " + source.name,
      },
    ],
  };

  return saveProposal(newData);
}

// ── Delete a proposal ─────────────────────────────────────────────────────────

export function deleteProposal(id: string): void {
  const proposals = loadAllProposals().filter((p) => p.id !== id);
  saveAllProposals(proposals);
}

// ── Rename a proposal ─────────────────────────────────────────────────────────

export function renameProposal(id: string, name: string): void {
  const proposals = loadAllProposals();
  const idx = proposals.findIndex((p) => p.id === id);
  if (idx !== -1) {
    proposals[idx] = { ...proposals[idx], name, updatedAt: now() };
    saveAllProposals(proposals);
  }
}

// ── Auto-save draft (current work in progress) ────────────────────────────────

export function saveDraft(data: SOWData): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, savedAt: now() }));
  } catch {
    // Silently fail if storage is full
  }
}

export function loadDraft(): { data: SOWData; savedAt: string } | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

// ── Format helpers ────────────────────────────────────────────────────────────

export function formatRelativeDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return isoString;
  }
}

export function getStorageUsageKB(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || "";
    return Math.round((raw.length * 2) / 1024); // UTF-16 bytes / 1024
  } catch {
    return 0;
  }
}
