import { and, eq, ilike, ne, or } from "drizzle-orm";
import { z } from "zod";
import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { getDb } from "@/core/db/client";
import { can } from "@/core/rbac/can";
import { customers } from "@/modules/customers/schema";
import { inventoryItems } from "@/modules/inventory/schema";
import { invoices } from "@/modules/invoices/schema";
import { leads } from "@/modules/leads/schema";
import { projects } from "@/modules/projects/schema";
import { tasks } from "@/modules/tasks/schema";

const querySchema = z.object({ q: z.string().trim().min(1).max(80) });

export type SearchHit = { id: string; title: string; subtitle: string; kind: string; href: string };

export const GET = route(async (req) => {
  const actor = await getActor();
  const { q } = parseQuery(req, querySchema);
  const pat = `%${q}%`;
  const db = getDb();
  const tid = actor.tenantId;

  const [leadRows, custRows, projRows, invRows, taskRows, stockRows] = await Promise.all([
    can(actor, "leads", "read")
      ? db.select({ id: leads.id, title: leads.name, sub: leads.phone }).from(leads)
          .where(and(eq(leads.tenantId, tid), ne(leads.status, "archived"), or(ilike(leads.name, pat), ilike(leads.phone, pat), ilike(leads.email, pat)))).limit(5)
      : [],
    can(actor, "customers", "read")
      ? db.select({ id: customers.id, title: customers.name, sub: customers.phone }).from(customers)
          .where(and(eq(customers.tenantId, tid), or(ilike(customers.name, pat), ilike(customers.phone, pat), ilike(customers.email, pat)))).limit(5)
      : [],
    can(actor, "projects", "read")
      ? db.select({ id: projects.id, title: projects.name, sub: projects.systemSize }).from(projects)
          .where(and(eq(projects.tenantId, tid), ne(projects.status, "archived"), or(ilike(projects.name, pat), ilike(projects.consumerNumber, pat)))).limit(5)
      : [],
    can(actor, "invoices", "read")
      ? db.select({ id: invoices.id, title: invoices.number, sub: invoices.status }).from(invoices)
          .where(and(eq(invoices.tenantId, tid), ilike(invoices.number, pat))).limit(5)
      : [],
    can(actor, "tasks", "read")
      ? db.select({ id: tasks.id, title: tasks.title, sub: tasks.number }).from(tasks)
          .where(and(eq(tasks.tenantId, tid), or(ilike(tasks.title, pat), ilike(tasks.number, pat)))).limit(4)
      : [],
    can(actor, "inventory", "read")
      ? db.select({ id: inventoryItems.id, title: inventoryItems.name, sub: inventoryItems.sku }).from(inventoryItems)
          .where(and(eq(inventoryItems.tenantId, tid), or(ilike(inventoryItems.name, pat), ilike(inventoryItems.sku, pat)))).limit(4)
      : [],
  ]);

  const hits: SearchHit[] = [
    ...leadRows.map((r) => ({ id: r.id, title: r.title, subtitle: r.sub || "Lead", kind: "Lead", href: `/dashboard/leads/${r.id}` })),
    ...custRows.map((r) => ({ id: r.id, title: r.title, subtitle: r.sub || "Customer", kind: "Customer", href: `/dashboard/customers/${r.id}` })),
    ...projRows.map((r) => ({ id: r.id, title: r.title, subtitle: r.sub || "Project", kind: "Project", href: `/dashboard/projects/${r.id}` })),
    ...invRows.map((r) => ({ id: r.id, title: r.title, subtitle: r.sub, kind: "Invoice", href: `/dashboard/invoices/${r.id}` })),
    ...taskRows.map((r) => ({ id: r.id, title: r.title, subtitle: r.sub, kind: "Task", href: "/dashboard/tasks" })),
    ...stockRows.map((r) => ({ id: r.id, title: r.title, subtitle: r.sub, kind: "Inventory", href: "/dashboard/inventory" })),
  ];

  return { hits };
});
