import { date, index, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, numeric } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { customers } from "../customers/schema";
import { projects } from "../projects/schema";
import { users } from "../users/schema";
import type { Line } from "./calc";
import { INVOICE_STATUSES } from "./constants";

export const invoiceStatus = pgEnum("invoice_status", INVOICE_STATUSES);

const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" }).notNull().default(0);

export type BillingSnapshot = { name: string; email: string; phone: string; address: string; city: string; state: string; gstin: string; taxMode?: "cgst_sgst" | "igst" };

export const invoices = pgTable(
  "invoices",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    number: text("number").notNull(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }),
    type: text("type").notNull().default("deposit"),
    status: invoiceStatus("status").notNull().default("draft"),
    currency: text("currency").notNull().default("INR"),
    issueDate: date("issue_date").notNull(),
    dueDate: date("due_date").notNull(),
    items: jsonb("items").$type<Line[]>().notNull().default([]),
    subTotal: money("sub_total"),
    discountTotal: money("discount_total"),
    taxTotal: money("tax_total"),
    grandTotal: money("grand_total"),
    amountPaid: money("amount_paid"),
    balanceDue: money("balance_due"),
    billing: jsonb("billing").$type<BillingSnapshot>().notNull(),
    notes: text("notes"),
    issuedAt: timestamp("issued_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    voidedAt: timestamp("voided_at", { withTimezone: true }),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("invoices_number_idx").on(t.tenantId, t.number),
    index("invoices_project_idx").on(t.projectId),
    index("invoices_tenant_status_idx").on(t.tenantId, t.status),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "restrict" }),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 14, scale: 2, mode: "number" }).notNull(),
    paymentDate: date("payment_date").notNull(),
    method: text("method").notNull().default("bank_transfer"),
    reference: text("reference"),
    notes: text("notes"),
    receivedBy: uuid("received_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payments_invoice_idx").on(t.invoiceId), index("payments_tenant_date_idx").on(t.tenantId, t.paymentDate)],
);
