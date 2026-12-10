import { and, eq, inArray, ne } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { createRepository } from "@/core/crud/repository";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { createRecordService } from "../contacts/record-service";
import { customers } from "../customers/schema";
import { customersService } from "../customers/service";
import { projects } from "./schema";
import type { ProjectsListQuery } from "./validators";

export const projectsRepo = createRepository(projects, {
  searchColumns: [projects.name, projects.systemSize, projects.discomName],
  sortable: { name: projects.name, createdAt: projects.createdAt },
  defaultSort: projects.createdAt,
});

const base = createRecordService({
  resource: "projects",
  entity: "project",
  label: "Project",
  repo: projectsRepo,
  // Staff see all projects; sales executives and customer logins only the ones assigned to them.
  seesAll: (role) => role !== "sales_executive" && role !== "customer",
  filter: (q: ProjectsListQuery) =>
    and(q.status ? eq(projects.status, q.status) : ne(projects.status, "archived"), q.customerId ? eq(projects.customerId, q.customerId) : undefined),
});

async function withCustomerNames<T extends { customerId: string }>(tenantId: string, rows: T[]) {
  const ids = [...new Set(rows.map((r) => r.customerId))];
  const found = ids.length
    ? await getDb().select({ id: customers.id, name: customers.name }).from(customers).where(and(eq(customers.tenantId, tenantId), inArray(customers.id, ids)))
    : [];
  const names = new Map(found.map((c) => [c.id, c.name]));
  return rows.map((r) => ({ ...r, customerName: names.get(r.customerId) ?? null }));
}

export const projectsService = {
  ...base,

  async list(actor: Actor, query: ProjectsListQuery) {
    const page = await base.list(actor, query);
    return { ...page, items: await withCustomerNames(actor.tenantId, page.items) };
  },

  async get(actor: Actor, id: string) {
    return (await withCustomerNames(actor.tenantId, [await base.get(actor, id)]))[0]!;
  },

  async create(actor: Actor, input: Parameters<typeof base.create>[1]) {
    assertCan(actor, "customers", "read");
    await customersService.find(actor, input.customerId); // must be a customer this actor can see
    return base.create(actor, input);
  },
};
