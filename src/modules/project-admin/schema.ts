import { jsonb, pgTable, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { projects } from "../projects/schema";
import type { ProjectAdmin } from "./validators";

/** Insurance, loan and subsidy details of a project: one row per project, one JSON blob per topic. */
export const projectAdmin = pgTable(
  "project_admin",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    insurance: jsonb("insurance").$type<ProjectAdmin["insurance"]>(),
    loan: jsonb("loan").$type<ProjectAdmin["loan"]>(),
    subsidy: jsonb("subsidy").$type<ProjectAdmin["subsidy"]>(),
    ...timestamps(),
  },
  (t) => [uniqueIndex("project_admin_project_idx").on(t.projectId)],
);
