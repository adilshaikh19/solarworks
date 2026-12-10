import type { ChecklistItem, READINESS_KEYS, Readiness } from "../schema";

export type InstallationRecord = {
  id: string;
  number: string;
  title: string;
  status: string;
  plannedStart: string | null;
  plannedEnd: string | null;
  assignedTo: string | null;
  readiness: Readiness;
  checklist: ChecklistItem[];
  readinessPercent: number;
  notes: string | null;
};

export const GATE_LABELS: Record<(typeof READINESS_KEYS)[number], string> = {
  permitReady: "Permits / DISCOM feasibility ready",
  materialReady: "Material delivered at site",
  paymentMilestoneReady: "Milestone payment received",
  siteReady: "Roof / site cleared & ready",
  safetyBriefingDone: "Team & safety briefing done",
};

export const DEFAULT_SOLAR_STEPS = [
  "Structure marking & anchor bolt fixing",
  "MMS (Mounting Structure) erection",
  "Solar panels mounting & torque check",
  "Inverter, ACDB & DCDB installation",
  "DC / AC cabling & MC4 termination",
  "Earthing pits & Lightning Arrester (LA)",
  "System testing, voltage check & commissioning",
  "Site photos & customer handover sign-off",
];
