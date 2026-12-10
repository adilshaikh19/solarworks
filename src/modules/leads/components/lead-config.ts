import { toOptions } from "@/lib/format";
import { CONTACT_FIELDS, type ContactRow, type FieldDef } from "../../contacts/types";
import { LEAD_PRIORITIES, LEAD_SOURCES, LEAD_STATUSES } from "../constants";

export type LeadRow = ContactRow & {
  systemSize: string | null;
  estimatedValue: number;
  propertyType: string | null;
  gridType: string | null;
  monthlyBill: number | null;
  sanctionedLoad: string | null;
  roofType: string | null;
  subsidyRequired: boolean | null;
  discom: string | null;
  consumerNumber: string | null;
  nextFollowUpAt: string | null;
  notes: string | null;
  priority: string;
  source: string;
  isConverted: boolean;
};

/** "archived" is reached through the Archive button, not the stage picker. */
export const STAGE_OPTIONS = toOptions(LEAD_STATUSES.filter((s) => s !== "archived"));
export const PRIORITY_OPTIONS = toOptions(LEAD_PRIORITIES);
export const SOURCE_OPTIONS = toOptions(LEAD_SOURCES);
export const SUBSIDY_OPTIONS = [
  { value: "true", label: "Yes (PM Surya Ghar)" },
  { value: "false", label: "No" },
];

export type LeadSection = { title: string; description: string; fields: FieldDef[]; includeAssignee?: boolean };

export const LEAD_SECTIONS: LeadSection[] = [
  {
    title: "Contact Details",
    description: "Primary person, phone number, and site address.",
    fields: CONTACT_FIELDS,
  },
  {
    title: "Solar Qualification",
    description: "Electricity usage, roof details, and system requirements.",
    fields: [
      { name: "propertyType", label: "Property Type", masterCategory: "property_type" },
      { name: "gridType", label: "Connection Type", masterCategory: "grid_type" },
      { name: "monthlyBill", label: "Monthly Electricity Bill (₹)", type: "number" },
      { name: "sanctionedLoad", label: "Sanctioned Load (kW)" },
      { name: "systemSize", label: "Recommended Size (e.g. 5kW)" },
      { name: "roofType", label: "Roof Type", masterCategory: "roof_type" },
      { name: "subsidyRequired", label: "Subsidy Required", options: SUBSIDY_OPTIONS },
      { name: "discom", label: "DISCOM / Utility", masterCategory: "discom" },
      { name: "consumerNumber", label: "Consumer Number" },
    ],
  },
  {
    title: "Pipeline & Follow-Up",
    description: "Commercial estimate, stage, ownership, and callback notes.",
    includeAssignee: true,
    fields: [
      { name: "estimatedValue", label: "Estimated Value (₹)", type: "number" },
      { name: "status", label: "Stage", options: STAGE_OPTIONS },
      { name: "priority", label: "Priority", options: PRIORITY_OPTIONS },
      { name: "source", label: "Lead Source", masterCategory: "lead_source" },
      { name: "nextFollowUpAt", label: "Next Follow-up Date", type: "date" },
      { name: "notes", label: "Requirement Notes", type: "textarea" },
    ],
  },
];

export const LEAD_FIELDS: FieldDef[] = LEAD_SECTIONS.flatMap((s) => s.fields);
