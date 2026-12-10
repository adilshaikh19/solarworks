import { text, uuid } from "drizzle-orm/pg-core";
import { users } from "../users/schema";

/** Person/contact columns shared by leads and customers. */
export const contactColumns = () => ({
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
});
