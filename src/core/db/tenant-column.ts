import { uuid } from "drizzle-orm/pg-core";
import { tenants } from "../../modules/tenants/schema";

/** Every business table carries this: rows are always scoped to one tenant. */
export const tenantColumn = () =>
  uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" });
