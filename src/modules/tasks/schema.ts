import { date, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { projects } from "../projects/schema";
import { users } from "../users/schema";

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const TASK_STATUSES = ["todo", "in_progress", "blocked", "done", "cancelled"] as const;
export const taskPriority = pgEnum("task_priority", PRIORITIES);
export const taskStatus = pgEnum("task_status", TASK_STATUSES);

export const tasks = pgTable(
  "tasks",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    number: text("number").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    priority: taskPriority("priority").notNull().default("medium"),
    status: taskStatus("status").notNull().default("todo"),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    dueDate: date("due_date"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("tasks_number_idx").on(t.tenantId, t.number),
    index("tasks_tenant_status_idx").on(t.tenantId, t.status),
    index("tasks_assignee_idx").on(t.assignedTo),
  ],
);
