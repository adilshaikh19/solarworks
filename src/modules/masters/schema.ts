import { boolean, index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";

/** Generic per-tenant master data (states, cities, discoms, etc.). */
export const masters = pgTable(
  "masters",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    category: text("category").notNull(),
    name: text("name").notNull(),
    parentId: uuid("parent_id"),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps(),
  },
  (t) => [index("masters_tenant_cat_idx").on(t.tenantId, t.category, t.parentId)],
);
