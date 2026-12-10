import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { idColumn } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { users } from "../users/schema";
import { ACTIVITY_KINDS, ENTITY_TYPES } from "./constants";

export const entityType = pgEnum("entity_type", ENTITY_TYPES);
export const activityKind = pgEnum("activity_kind", ACTIVITY_KINDS);

/** Append-only timeline: system events and logged communications. */
export const activities = pgTable(
  "activities",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    entityType: entityType("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    kind: activityKind("kind").notNull(),
    body: text("body"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activities_entity_idx").on(t.tenantId, t.entityType, t.entityId, t.createdAt)],
);
