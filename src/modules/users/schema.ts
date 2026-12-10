import { boolean, index, jsonb, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";

/** Also Better Auth's `user` model: keep the base columns (name, email, emailVerified, image). */
export const users = pgTable(
  "users",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    role: text("role").notNull().default("sales_executive"),
    isSuperAdmin: boolean("is_super_admin").notNull().default(false),
    /** Optional per-user permission grants (`["leads:read", ...]`). When null, inherits from role. */
    permissions: jsonb("permissions").$type<string[] | null>(),
    phone: text("phone"),
    department: text("department"),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps(),
  },
  (t) => [index("users_tenant_idx").on(t.tenantId)],
);

/** Tenant-defined custom roles (or customized built-in role overrides). */
export const customRoles = pgTable(
  "custom_roles",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    grants: jsonb("grants").$type<string[]>().notNull().default([]),
    ...timestamps(),
  },
  (t) => [uniqueIndex("custom_roles_tenant_slug_idx").on(t.tenantId, t.slug)],
);

export type User = typeof users.$inferSelect;
export type CustomRole = typeof customRoles.$inferSelect;
