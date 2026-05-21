// SOW Generator - Type Definitions
// Design: Corporate Modernism - Navy #1B3A6B + Teal #00B0C8

export type SeniorityLevel =
  | "Junior"
  | "Mid-Level"
  | "Senior"
  | "Principal"
  | "Architect"
  | "Manager"
  | "Director";

export interface Resource {
  id: string;
  role: string;
  seniorityLevel: SeniorityLevel;
  technology: string;
  estimatedHours: number;
  regularRate: number;
  specialRate: number;
}

export interface ScopeItem {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface AssumptionItem {
  id: string;
  title: string;
  description: string;
}

export interface OutOfScopeItem {
  id: string;
  title: string;
  description: string;
}

export interface CustomerActivityItem {
  id: string;
  category: string;
  items: string[];
}

export interface TimelinePhase {
  id: string;
  phase: string;
  duration: string;
  description: string;
}

export interface RevisionEntry {
  id: string;
  version: string;
  date: string;
  author: string;
  description: string;
}

export interface SOWData {
  // Section 1 - Project Info
  clientName: string;
  projectName: string;
  crmId: string;                   // CRM opportunity / deal ID
  clientLogoBase64: string;        // base64 data URL of the client logo
  msaDate: string;
  sowEffectiveDate: string;
  consultantName: string;
  consultantRepName: string;
  consultantRepTitle: string;
  currency: "CAD" | "USD";

  // Version control
  sowVersion: string;
  revisionHistory: RevisionEntry[];

  // Section 2 - Overview
  projectOverview: string;

  // Section 3 - Scope
  scopeItems: ScopeItem[];
  assumptions: AssumptionItem[];
  outOfScope: OutOfScopeItem[];

  // Section 3.2 - Approach & Timing
  approachDescription: string;
  estimatedStartDate: string;      // e.g. "2026-06-02" or "June 2, 2026"
  timelinePhases: TimelinePhase[];

  // Section 4 - Customer Responsibilities
  customerActivities: CustomerActivityItem[];

  // Section 5 - Investment
  resources: Resource[];
  additionalNotes: string[];
}

export const defaultSOWData: SOWData = {
  clientName: "",
  projectName: "",
  crmId: "",
  clientLogoBase64: "",
  msaDate: "",
  sowEffectiveDate: new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  consultantName: "IMPROVING TORONTO INC.",
  consultantRepName: "Luke McGrath",
  consultantRepTitle: "President - Improving Toronto Inc.",
  currency: "CAD",

  sowVersion: "1.00",
  revisionHistory: [
    {
      id: "rev-1",
      version: "",
      date: "",
      author: "",
      description: "",
    },
  ],

  projectOverview: "",

  scopeItems: [
    {
      id: "scope-1",
      label: "A",
      title: "",
      description: "",
    },
  ],

  assumptions: [
    {
      id: "assumption-1",
      title: "System Access",
      description:
        "The Customer will provide timely access to all systems within the scope of this engagement. This includes all required environments (e.g., Development, Quality, and Production, if applicable), as well as the necessary connectivity to support data extraction and validation activities.",
    },
    {
      id: "assumption-2",
      title: "Administrative Privileges",
      description:
        "The Customer will grant appropriate administrative access to all relevant platforms. This access is required to enable the creation, configuration, and deployment of artifacts as defined in the project scope.",
    },
    {
      id: "assumption-3",
      title: "Business Rules Definition",
      description:
        "The Customer is responsible for defining and validating all business rules associated with the proposed solution. These inputs are critical to ensure alignment between technical implementation and business expectations.",
    },
  ],

  outOfScope: [
    {
      id: "oos-1",
      title: "",
      description: "",
    },
  ],

  estimatedStartDate: "",

  approachDescription:
    "The duration will be approximately {X} weeks for the duration of the project depending on Customer scheduling. Opportunities may exist to alter the duration, and precise timelines will be confirmed as part of the project management activities. Consultant will perform work through remote activities, and details of work arrangement will be clarified during the project kick-off meeting and throughout the engagement.",

  timelinePhases: [
    {
      id: "phase-1",
      phase: "Phase 1",
      duration: "",
      description: "",
    },
  ],

  customerActivities: [
    {
      id: "ca-1",
      category: "Customer Project Management",
      items: [
        "Stakeholder management and corporate communication",
        "Internal resources and business areas coordination",
        "Change management and user adoption",
        "Provide timely sign-off on all testing phases, including User Acceptance Testing (UAT)",
      ],
    },
    {
      id: "ca-2",
      category: "Timely Access to Resources",
      items: [
        "Provide consultant teams with prompt and consistent access to necessary systems, environments, and credentials required throughout the project lifecycle",
      ],
    },
    {
      id: "ca-3",
      category: "Dedicated Personnel",
      items: [
        "Allocate appropriate subject matter experts and technical staff who will actively participate in design sessions, testing, validation activities, and knowledge transfer sessions",
      ],
    },
    {
      id: "ca-4",
      category: "Prompt Decision-Making",
      items: [
        "Provide timely responses, feedback, and approvals to maintain project momentum and ensure adherence to established timelines and milestones",
      ],
    },
  ],

  resources: [
    {
      id: "res-1",
      role: "",
      seniorityLevel: "Senior",
      technology: "",
      estimatedHours: 0,
      regularRate: 0,
      specialRate: 0,
    },
  ],

  additionalNotes: [
    "All amounts represented in CAD.",
    "Taxes are not included in any of the represented amounts.",
  ],
};

export function calculateResourceFee(resource: Resource): number {
  return resource.estimatedHours * resource.specialRate;
}

export function calculateTotalHours(resources: Resource[]): number {
  return resources.reduce((sum, r) => sum + (r.estimatedHours || 0), 0);
}

export function calculateTotalFees(resources: Resource[]): number {
  return resources.reduce((sum, r) => sum + calculateResourceFee(r), 0);
}

export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const SENIORITY_LEVELS: SeniorityLevel[] = [
  "Junior",
  "Mid-Level",
  "Senior",
  "Principal",
  "Architect",
  "Manager",
  "Director",
];

export const SCOPE_LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
