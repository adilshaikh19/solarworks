import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { idColumn } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { entityType } from "../activity/schema";
import { users } from "../users/schema";

/** Metadata only; bytes live in the storage adapter under `<tenantId>/<id>`. */
export const files = pgTable(
  "files",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    entityType: entityType("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    name: text("name").notNull(),
    mimeType: text("mime_type").notNull(),
    size: integer("size").notNull(),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("files_entity_idx").on(t.tenantId, t.entityType, t.entityId)],
);
