import { date, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { projects } from "../projects/schema";
import { users } from "../users/schema";

export const INSTALLATION_STATUSES = ["draft", "scheduled", "in_progress", "paused", "completed", "on_hold", "cancelled"] as const;
/** The five yes/no gates before crews go to site. */
export const READINESS_KEYS = ["permitReady", "materialReady", "paymentMilestoneReady", "siteReady", "safetyBriefingDone"] as const;
export const installationStatus = pgEnum("installation_status", INSTALLATION_STATUSES);

export type Readiness = Record<(typeof READINESS_KEYS)[number], boolean>;
export type ChecklistItem = { label: string; done: boolean };

export const installations = pgTable(
  "installations",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    number: text("number").notNull(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    title: text("title").notNull().default("Solar Installation Work Order"),
    status: installationStatus("status").notNull().default("draft"),
    plannedStart: date("planned_start"),
    plannedEnd: date("planned_end"),
    /** The supervisor. Named like other modules so the shared scoping works. */
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    readiness: jsonb("readiness").$type<Readiness>().notNull(),
    checklist: jsonb("checklist").$type<ChecklistItem[]>().notNull().default([]),
    /** Share of gates + checklist items done, kept up to date by the service. */
    readinessPercent: integer("readiness_percent").notNull().default(0),
    notes: text("notes"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("installations_number_idx").on(t.tenantId, t.number),
    index("installations_project_idx").on(t.projectId),
    index("installations_tenant_status_idx").on(t.tenantId, t.status),
  ],
);
