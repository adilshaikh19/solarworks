import { index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { customers } from "../customers/schema";
import { projects } from "../projects/schema";
import { PRIORITIES } from "../tasks/schema";
import { users } from "../users/schema";

export const SERVICE_STATUSES = ["open", "scheduled", "in_progress", "on_hold", "completed", "cancelled"] as const;
export const serviceStatus = pgEnum("service_status", SERVICE_STATUSES);
export const servicePriority = pgEnum("service_priority", PRIORITIES);

export const serviceRequests = pgTable(
  "service_requests",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    number: text("number").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    category: text("category").notNull().default("Maintenance"),
    priority: servicePriority("priority").notNull().default("medium"),
    status: serviceStatus("status").notNull().default("open"),
    source: text("source").notNull().default("Phone"),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    resolution: text("resolution"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("service_number_idx").on(t.tenantId, t.number),
    index("service_tenant_status_idx").on(t.tenantId, t.status),
    index("service_project_idx").on(t.projectId),
  ],
);
