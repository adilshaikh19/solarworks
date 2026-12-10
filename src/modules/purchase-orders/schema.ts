import { date, index, jsonb, numeric, pgEnum, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { projects } from "../projects/schema";
import { users } from "../users/schema";
import { vendors } from "../vendors/schema";
import type { PoLine } from "./calc";
import { PO_STATUSES } from "./constants";

export const poStatus = pgEnum("po_status", PO_STATUSES);
const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" }).notNull().default(0);

export const purchaseOrders = pgTable(
  "purchase_orders",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    number: text("number").notNull(),
    vendorId: uuid("vendor_id").notNull().references(() => vendors.id, { onDelete: "restrict" }),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    status: poStatus("status").notNull().default("draft"),
    expectedDate: date("expected_date"),
    items: jsonb("items").$type<PoLine[]>().notNull().default([]),
    subTotal: money("sub_total"),
    taxTotal: money("tax_total"),
    shipping: money("shipping"),
    grandTotal: money("grand_total"),
    notes: text("notes"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("po_number_idx").on(t.tenantId, t.number),
    index("po_tenant_status_idx").on(t.tenantId, t.status),
    index("po_vendor_idx").on(t.vendorId),
  ],
);
