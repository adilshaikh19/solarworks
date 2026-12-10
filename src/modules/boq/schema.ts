import { index, jsonb, numeric, pgEnum, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { projects } from "../projects/schema";
import { users } from "../users/schema";
import type { BoqLine } from "./calc";
import { BOQ_STATUSES } from "./constants";

export const boqStatus = pgEnum("boq_status", BOQ_STATUSES);
const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" }).notNull().default(0);

export const boqs = pgTable(
  "boqs",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    number: text("number").notNull(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    title: text("title").notNull().default("Project BOQ"),
    version: text("version").notNull().default("v1.0"),
    status: boqStatus("status").notNull().default("draft"),
    revisionOf: uuid("revision_of"),
    items: jsonb("items").$type<BoqLine[]>().notNull().default([]),
    materialCost: money("material_cost"),
    wastageCost: money("wastage_cost"),
    totalCost: money("total_cost"),
    notes: text("notes"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [uniqueIndex("boq_number_idx").on(t.tenantId, t.number), index("boq_project_idx").on(t.projectId)],
);
