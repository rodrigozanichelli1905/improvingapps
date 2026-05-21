// SOW Generator - Context Provider
// Design: Corporate Modernism - Navy #1B3A6B + Teal #00B0C8

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { nanoid } from "nanoid";
import {
  AssumptionItem,
  CustomerActivityItem,
  OutOfScopeItem,
  Resource,
  RevisionEntry,
  ScopeItem,
  SOWData,
  TimelinePhase,
  defaultSOWData,
} from "@/lib/sowTypes";
import { saveDraft, loadDraft } from "@/lib/proposalStorage";

interface SOWContextType {
  data: SOWData;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  updateField: <K extends keyof SOWData>(field: K, value: SOWData[K]) => void;
  currentProposalId: string | null;
  setCurrentProposalId: (id: string | null) => void;
  loadProposal: (data: SOWData, id?: string) => void;

  // Scope items
  addScopeItem: () => void;
  updateScopeItem: (id: string, updates: Partial<ScopeItem>) => void;
  removeScopeItem: (id: string) => void;

  // Assumptions
  addAssumption: () => void;
  updateAssumption: (id: string, updates: Partial<AssumptionItem>) => void;
  removeAssumption: (id: string) => void;

  // Out of scope
  addOutOfScope: () => void;
  updateOutOfScope: (id: string, updates: Partial<OutOfScopeItem>) => void;
  removeOutOfScope: (id: string) => void;

  // Timeline phases
  addTimelinePhase: () => void;
  updateTimelinePhase: (id: string, updates: Partial<TimelinePhase>) => void;
  removeTimelinePhase: (id: string) => void;

  // Customer activities
  addCustomerActivity: () => void;
  updateCustomerActivity: (id: string, updates: Partial<CustomerActivityItem>) => void;
  removeCustomerActivity: (id: string) => void;
  addActivityItem: (categoryId: string) => void;
  updateActivityItem: (categoryId: string, index: number, value: string) => void;
  removeActivityItem: (categoryId: string, index: number) => void;

  // Revision history
  addRevision: () => void;
  updateRevision: (id: string, updates: Partial<RevisionEntry>) => void;
  removeRevision: (id: string) => void;

  // Resources
  addResource: () => void;
  updateResource: (id: string, updates: Partial<Resource>) => void;
  removeResource: (id: string) => void;

  // Notes
  addNote: () => void;
  updateNote: (index: number, value: string) => void;
  removeNote: (index: number) => void;

  resetData: () => void;
}

const SOWContext = createContext<SOWContextType | null>(null);

export function SOWProvider({ children }: { children: React.ReactNode }) {
  // Initialize from draft if available
  const [data, setData] = useState<SOWData>(() => {
    const draft = loadDraft();
    return draft ? draft.data : defaultSOWData;
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [currentProposalId, setCurrentProposalId] = useState<string | null>(null);

  // Auto-save draft on every data change (debounced via useEffect)
  useEffect(() => {
    const timer = setTimeout(() => {
      saveDraft(data);
    }, 800);
    return () => clearTimeout(timer);
  }, [data]);

  const loadProposal = useCallback((proposalData: SOWData, id?: string) => {
    setData(proposalData);
    setCurrentStep(0);
    setCurrentProposalId(id || null);
  }, []);

  const updateField = useCallback(<K extends keyof SOWData>(field: K, value: SOWData[K]) => {
    setData((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Scope items
  const addScopeItem = useCallback(() => {
    setData((prev) => ({
      ...prev,
      scopeItems: [
        ...prev.scopeItems,
        { id: nanoid(), label: "", title: "", description: "" },
      ],
    }));
  }, []);

  const updateScopeItem = useCallback((id: string, updates: Partial<ScopeItem>) => {
    setData((prev) => ({
      ...prev,
      scopeItems: prev.scopeItems.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, []);

  const removeScopeItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      scopeItems: prev.scopeItems.filter((item) => item.id !== id),
    }));
  }, []);

  // Assumptions
  const addAssumption = useCallback(() => {
    setData((prev) => ({
      ...prev,
      assumptions: [
        ...prev.assumptions,
        { id: nanoid(), title: "", description: "" },
      ],
    }));
  }, []);

  const updateAssumption = useCallback((id: string, updates: Partial<AssumptionItem>) => {
    setData((prev) => ({
      ...prev,
      assumptions: prev.assumptions.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, []);

  const removeAssumption = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      assumptions: prev.assumptions.filter((item) => item.id !== id),
    }));
  }, []);

  // Out of scope
  const addOutOfScope = useCallback(() => {
    setData((prev) => ({
      ...prev,
      outOfScope: [...prev.outOfScope, { id: nanoid(), title: "", description: "" }],
    }));
  }, []);

  const updateOutOfScope = useCallback((id: string, updates: Partial<OutOfScopeItem>) => {
    setData((prev) => ({
      ...prev,
      outOfScope: prev.outOfScope.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, []);

  const removeOutOfScope = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      outOfScope: prev.outOfScope.filter((item) => item.id !== id),
    }));
  }, []);

  // Timeline phases
  const addTimelinePhase = useCallback(() => {
    setData((prev) => ({
      ...prev,
      timelinePhases: [
        ...prev.timelinePhases,
        { id: nanoid(), phase: `Phase ${prev.timelinePhases.length + 1}`, duration: "", description: "" },
      ],
    }));
  }, []);

  const updateTimelinePhase = useCallback((id: string, updates: Partial<TimelinePhase>) => {
    setData((prev) => ({
      ...prev,
      timelinePhases: prev.timelinePhases.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, []);

  const removeTimelinePhase = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      timelinePhases: prev.timelinePhases.filter((item) => item.id !== id),
    }));
  }, []);

  // Customer activities
  const addCustomerActivity = useCallback(() => {
    setData((prev) => ({
      ...prev,
      customerActivities: [
        ...prev.customerActivities,
        { id: nanoid(), category: "", items: [""] },
      ],
    }));
  }, []);

  const updateCustomerActivity = useCallback((id: string, updates: Partial<CustomerActivityItem>) => {
    setData((prev) => ({
      ...prev,
      customerActivities: prev.customerActivities.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, []);

  const removeCustomerActivity = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      customerActivities: prev.customerActivities.filter((item) => item.id !== id),
    }));
  }, []);

  const addActivityItem = useCallback((categoryId: string) => {
    setData((prev) => ({
      ...prev,
      customerActivities: prev.customerActivities.map((cat) =>
        cat.id === categoryId ? { ...cat, items: [...cat.items, ""] } : cat
      ),
    }));
  }, []);

  const updateActivityItem = useCallback((categoryId: string, index: number, value: string) => {
    setData((prev) => ({
      ...prev,
      customerActivities: prev.customerActivities.map((cat) => {
        if (cat.id !== categoryId) return cat;
        const newItems = [...cat.items];
        newItems[index] = value;
        return { ...cat, items: newItems };
      }),
    }));
  }, []);

  const removeActivityItem = useCallback((categoryId: string, index: number) => {
    setData((prev) => ({
      ...prev,
      customerActivities: prev.customerActivities.map((cat) => {
        if (cat.id !== categoryId) return cat;
        return { ...cat, items: cat.items.filter((_, i) => i !== index) };
      }),
    }));
  }, []);

  // Revision history
  const addRevision = useCallback(() => {
    const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" });
    setData((prev) => ({
      ...prev,
      revisionHistory: [
        ...prev.revisionHistory,
        {
          id: nanoid(),
          version: "",
          date: today,
          author: prev.consultantRepName || "",
          description: "",
        },
      ],
    }));
  }, []);

  const updateRevision = useCallback((id: string, updates: Partial<RevisionEntry>) => {
    setData((prev) => ({
      ...prev,
      revisionHistory: prev.revisionHistory.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    }));
  }, []);

  const removeRevision = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      revisionHistory: prev.revisionHistory.filter((r) => r.id !== id),
    }));
  }, []);

  // Resources
  const addResource = useCallback(() => {
    setData((prev) => ({
      ...prev,
      resources: [
        ...prev.resources,
        {
          id: nanoid(),
          role: "",
          seniorityLevel: "Senior" as const,
          technology: "",
          estimatedHours: 0,
          regularRate: 0,
          specialRate: 0,
        },
      ],
    }));
  }, []);

  const updateResource = useCallback((id: string, updates: Partial<Resource>) => {
    setData((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    }));
  }, []);

  const removeResource = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  }, []);

  // Notes
  const addNote = useCallback(() => {
    setData((prev) => ({
      ...prev,
      additionalNotes: [...prev.additionalNotes, ""],
    }));
  }, []);

  const updateNote = useCallback((index: number, value: string) => {
    setData((prev) => {
      const newNotes = [...prev.additionalNotes];
      newNotes[index] = value;
      return { ...prev, additionalNotes: newNotes };
    });
  }, []);

  const removeNote = useCallback((index: number) => {
    setData((prev) => ({
      ...prev,
      additionalNotes: prev.additionalNotes.filter((_, i) => i !== index),
    }));
  }, []);

  const resetData = useCallback(() => {
    setData(defaultSOWData);
    setCurrentStep(0);
  }, []);

  return (
    <SOWContext.Provider
      value={{
        data,
        currentStep,
        setCurrentStep,
        updateField,
        currentProposalId,
        setCurrentProposalId,
        loadProposal,
        addScopeItem,
        updateScopeItem,
        removeScopeItem,
        addAssumption,
        updateAssumption,
        removeAssumption,
        addOutOfScope,
        updateOutOfScope,
        removeOutOfScope,
        addTimelinePhase,
        updateTimelinePhase,
        removeTimelinePhase,
        addCustomerActivity,
        updateCustomerActivity,
        removeCustomerActivity,
        addActivityItem,
        updateActivityItem,
        removeActivityItem,
        addRevision,
        updateRevision,
        removeRevision,
        addResource,
        updateResource,
        removeResource,
        addNote,
        updateNote,
        removeNote,
        resetData,
      }}
    >
      {children}
    </SOWContext.Provider>
  );
}

export function useSOW() {
  const ctx = useContext(SOWContext);
  if (!ctx) throw new Error("useSOW must be used within SOWProvider");
  return ctx;
}
