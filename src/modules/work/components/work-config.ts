import { toOptions } from "@/lib/format";
import type { FieldDef } from "../../contacts/types";
import { FEASIBILITY_STATUSES, SURVEY_STATUSES, type WorkKind } from "../constants";

const text = (name: string, label: string): FieldDef => ({ name, label });
const num = (name: string, label: string): FieldDef => ({ name, label, type: "number" });
const long = (name: string, label: string): FieldDef => ({ name, label, type: "textarea" });

export type SurveyRow = {
  id: string;
  entityType: string;
  entityId: string;
  parentName: string | null;
  status: string;
  assignedTo: string | null;
  assigneeName: string | null;
  scheduledDate: string | null;
  siteAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  roofType: string | null;
  roofMaterial: string | null;
  roofDimensions: string | null;
  shadowFreeArea: number | null;
  panelOrientation: string | null;
  shadingNotes: string | null;
  electricityConsumption: string | null;
  sanctionedLoad: string | null;
  meterType: string | null;
  inverterLocation: string | null;
  cableRunMeters: number | null;
  earthingSpot: string | null;
  recommendedKw: number | null;
  feasibilityStatus: string;
  engineerNotes: string | null;
  createdAt: string;
  updatedAt: string;
};

export const SURVEY_SECTIONS: { title: string; description: string; fields: FieldDef[]; hasGps?: boolean }[] = [
  {
    title: "Schedule & Location",
    description: "Visit schedule, site address, and GPS coordinates.",
    hasGps: true,
    fields: [
      { name: "status", label: "Status", options: toOptions(SURVEY_STATUSES) },
      { name: "scheduledDate", label: "Scheduled Date", type: "date" },
      num("latitude", "Latitude"),
      num("longitude", "Longitude"),
      long("siteAddress", "Site Address"),
    ],
  },
  {
    title: "Roof & Shadow Assessment",
    description: "Roof structure, usable area, orientation, and shading.",
    fields: [
      { name: "roofType", label: "Roof Type", masterCategory: "roof_type" },
      num("shadowFreeArea", "Shadow-Free Area (sq.ft.)"),
      text("roofDimensions", "Roof Dimensions (e.g. 30x40 ft)"),
      text("roofMaterial", "Roof Material"),
      text("panelOrientation", "Panel Orientation / Tilt"),
      long("shadingNotes", "Shading Notes"),
    ],
  },
  {
    title: "Electrical & Cable Audit",
    description: "Metering, sanctioned load, inverter spot, and cable run.",
    fields: [
      text("meterType", "Meter Type (1 / 3 Phase)"),
      text("sanctionedLoad", "Sanctioned Load (kW)"),
      text("electricityConsumption", "Monthly Consumption (kWh)"),
      text("inverterLocation", "Inverter & DB Location"),
      num("cableRunMeters", "Approx. Cable Run (m)"),
      text("earthingSpot", "Earthing & LA Spot"),
    ],
  },
  {
    title: "Feasibility & Verdict",
    description: "Recommended system capacity and engineer sign-off.",
    fields: [
      { name: "feasibilityStatus", label: "Feasibility Verdict", options: toOptions(FEASIBILITY_STATUSES) },
      num("recommendedKw", "Recommended Size (kW)"),
      long("engineerNotes", "Engineer Notes"),
    ],
  },
];

export const SURVEY_SCHEDULE_FIELDS: FieldDef[] = [
  { name: "scheduledDate", label: "Scheduled Date", type: "date" },
  long("siteAddress", "Site Address"),
  long("engineerNotes", "Instructions for Engineer"),
];

type Config = { tab: string; singular: string; fields: FieldDef[]; summary: string[] };

export const WORK_CONFIG: Record<WorkKind, Config> = {
  surveys: {
    tab: "Site Survey",
    singular: "Site Survey",
    summary: ["scheduledDate", "recommendedKw", "feasibilityStatus"],
    fields: SURVEY_SECTIONS.flatMap((s) => s.fields),
  },
};
