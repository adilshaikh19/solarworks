import { index, pgEnum, pgTable, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { contactColumns } from "../contacts/columns";
import { leads } from "../leads/schema";
import { CUSTOMER_STATUSES } from "./constants";

export const customerStatus = pgEnum("customer_status", CUSTOMER_STATUSES);

export const customers = pgTable(
  "customers",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    ...contactColumns(),
    status: customerStatus("status").notNull().default("active"),
    /** Unique: a lead can only ever be converted once. */
    originalLeadId: uuid("original_lead_id").unique().references(() => leads.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [index("customers_tenant_idx").on(t.tenantId, t.createdAt), index("customers_assigned_idx").on(t.assignedTo)],
);
