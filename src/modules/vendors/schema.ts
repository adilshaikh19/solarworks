import { index, integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";

export const VENDOR_STATUSES = ["active", "inactive"] as const;
export const vendorStatus = pgEnum("vendor_status", VENDOR_STATUSES);

export const vendors = pgTable(
  "vendors",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    name: text("name").notNull(),
    contactPerson: text("contact_person"),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    city: text("city"),
    state: text("state"),
    gstNumber: text("gst_number"),
    paymentTermsDays: integer("payment_terms_days").notNull().default(0),
    leadTimeDays: integer("lead_time_days").notNull().default(0),
    rating: integer("rating").notNull().default(0),
    status: vendorStatus("status").notNull().default("active"),
    /** Comma separated, e.g. "Panels, Inverters". */
    categories: text("categories"),
    notes: text("notes"),
    ...timestamps(),
  },
  (t) => [index("vendors_tenant_status_idx").on(t.tenantId, t.status)],
);
