import { toOptions } from "@/lib/format";
import { CONTACT_FIELDS, type FieldDef } from "../../contacts/types";
import { CUSTOMER_STATUSES } from "../constants";

export const CUSTOMER_STATUS_OPTIONS = toOptions(CUSTOMER_STATUSES.filter((s) => s !== "archived"));

export const CUSTOMER_FIELDS: FieldDef[] = [
  ...CONTACT_FIELDS,
  { name: "status", label: "Status", options: CUSTOMER_STATUS_OPTIONS },
];
