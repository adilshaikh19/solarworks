import { timestamp, uuid } from "drizzle-orm/pg-core";

/** Primary key shared by every table. */
export const idColumn = () => uuid("id").primaryKey().defaultRandom();

/** created_at / updated_at shared by every table. */
export const timestamps = () => ({
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
