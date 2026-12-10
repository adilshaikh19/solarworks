import { toOptions } from "@/lib/format";
import type { FieldDef, RecordBase } from "../../contacts/types";
import { NET_METERING_STATUSES, PROJECT_STATUSES } from "../constants";

export type ProjectRow = RecordBase & {
  customerId: string;
  customerName: string | null;
  systemSize: string | null;
  contractValue: number;
  moduleType: string | null;
  startDate: string | null;
  endDate: string | null;
  systemType: string | null;
  panelBrand: string | null;
  panelWattage: number | null;
  totalPanels: number | null;
  inverterBrand: string | null;
  inverterCapacity: number | null;
  discomName: string | null;
  consumerNumber: string | null;
  sanctionedLoad: number | null;
  netMeteringStatus: string | null;
};

const choices = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export const STATUS_OPTIONS = toOptions(PROJECT_STATUSES.filter((s) => s !== "archived"));

export const PROJECT_SECTIONS: { title: string; description: string; fields: FieldDef[] }[] = [
  {
    title: "Project & Commercial",
    description: "Client linkage, execution stage, schedule, and contract value.",
    fields: [
      { name: "customerName", label: "Customer", readOnly: true },
      { name: "name", label: "Project Name", required: true },
      { name: "status", label: "Status", options: STATUS_OPTIONS },
      { name: "systemSize", label: "System Size (e.g. 5kW)" },
      { name: "contractValue", label: "Contract Value (₹)", type: "number" },
      { name: "startDate", label: "Start Date", type: "date" },
      { name: "endDate", label: "End Date", type: "date" },
    ],
  },
  {
    title: "Technical & Equipment",
    description: "Solar architecture, panels, and inverter specifications.",
    fields: [
      { name: "systemType", label: "System Type", masterCategory: "grid_type" },
      { name: "moduleType", label: "Module Type", masterCategory: "module_type" },
      { name: "panelBrand", label: "Panel Brand" },
      { name: "panelWattage", label: "Panel Wattage (Wp)", type: "number" },
      { name: "totalPanels", label: "Total Panels", type: "number" },
      { name: "inverterBrand", label: "Inverter Brand" },
      { name: "inverterCapacity", label: "Inverter Capacity (kW)", type: "number" },
    ],
  },
  {
    title: "DISCOM & Net Metering",
    description: "Utility provider, consumer details, and grid synchronization.",
    fields: [
      { name: "discomName", label: "DISCOM", masterCategory: "discom" },
      { name: "consumerNumber", label: "Consumer Number" },
      { name: "sanctionedLoad", label: "Sanctioned Load (kW)", type: "number" },
      { name: "netMeteringStatus", label: "Net Metering", options: choices(NET_METERING_STATUSES) },
    ],
  },
];

/** Fields editable on an existing project (the customer is fixed once created). */
export const PROJECT_FIELDS: FieldDef[] = PROJECT_SECTIONS.flatMap((s) => s.fields);
