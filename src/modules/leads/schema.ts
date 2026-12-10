import { boolean, index, numeric, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { contactColumns } from "../contacts/columns";
import { LEAD_PRIORITIES, LEAD_STATUSES } from "./constants";

export const leadStatus = pgEnum("lead_status", LEAD_STATUSES);
export const leadPriority = pgEnum("lead_priority", LEAD_PRIORITIES);

export const leads = pgTable(
  "leads",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    ...contactColumns(),
    systemSize: text("system_size"),
    estimatedValue: numeric("estimated_value", { precision: 14, scale: 2, mode: "number" }).notNull().default(0),
    propertyType: text("property_type"),
    gridType: text("grid_type"),
    monthlyBill: numeric("monthly_bill", { precision: 12, scale: 2, mode: "number" }),
    sanctionedLoad: text("sanctioned_load"),
    roofType: text("roof_type"),
    subsidyRequired: boolean("subsidy_required"),
    discom: text("discom"),
    consumerNumber: text("consumer_number"),
    nextFollowUpAt: timestamp("next_follow_up_at", { withTimezone: true }),
    notes: text("notes"),
    status: leadStatus("status").notNull().default("new"),
    priority: leadPriority("priority").notNull().default("medium"),
    source: text("source").notNull().default("manual"),
    isConverted: boolean("is_converted").notNull().default(false),
    ...timestamps(),
  },
  (t) => [index("leads_tenant_status_idx").on(t.tenantId, t.status), index("leads_assigned_idx").on(t.assignedTo)],
);
