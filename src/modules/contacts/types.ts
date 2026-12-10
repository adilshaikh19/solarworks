import type { MasterCategory } from "@/modules/masters/constants";

/** What every assignable record (lead, customer, project) has; dates arrive as strings. */
export type RecordBase = {
  id: string;
  name: string;
  status: string;
  assignedTo: string | null;
  assigneeName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ContactRow = RecordBase & {
  email: string | null;
  phone: string;
  address: string | null;
  city: string | null;
  state: string | null;
};

export type Option = { value: string; label: string };

/** Describes one input; drives both the form and the detail overview. */
export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "textarea";
  options?: Option[];
  /** Renders a searchable MasterSelect with inline "+ Add New". */
  masterCategory?: MasterCategory;
  /** Optional parent field name (e.g. "state" for "city"). */
  masterParentField?: string;
  required?: boolean;
  /** Shown in the overview but not editable (e.g. a joined name). */
  readOnly?: boolean;
  /** Only asked for when creating (e.g. opening stock). */
  createOnly?: boolean;
};

export const CONTACT_FIELDS: FieldDef[] = [
  { name: "name", label: "Full Name", required: true },
  { name: "phone", label: "Phone", type: "tel", required: true },
  { name: "email", label: "Email", type: "email" },
  { name: "state", label: "State", masterCategory: "state" },
  { name: "city", label: "City", masterCategory: "city", masterParentField: "state" },
  { name: "address", label: "Address", type: "textarea" },
];
