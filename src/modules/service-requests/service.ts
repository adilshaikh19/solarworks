import { and, eq } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { createSimpleService } from "@/core/crud/simple-service";
import { getDb } from "@/core/db/client";
import { yearNumber } from "@/core/db/counters";
import { errors } from "@/core/errors";
import type { Actor } from "@/core/rbac/roles";
import { customersService } from "../customers/service";
import { assertLinks, stampStatus, withLinkNames } from "../ops/helpers";
import { projectsService } from "../projects/service";
import { serviceRequests } from "./schema";
import type { ServiceListQuery } from "./validators";

export const serviceRepo = createRepository(serviceRequests, {
  searchColumns: [serviceRequests.title, serviceRequests.number],
  sortable: { scheduledAt: serviceRequests.scheduledAt, createdAt: serviceRequests.createdAt },
  defaultSort: serviceRequests.createdAt,
});

const RULES = { started: ["in_progress"], finished: ["completed"] } as const;

/** A request may point at a customer and/or project; a project fixes the customer. */
async function checkRefs(actor: Actor, input: { assignedTo?: string | null; projectId?: string | null; customerId?: string | null }) {
  await assertLinks(actor, input);
  if (input.customerId) await customersService.find(actor, input.customerId);
  if (input.projectId && input.customerId) {
    const project = await projectsService.find(actor, input.projectId);
    if (project.customerId !== input.customerId) throw errors.badRequest("That project belongs to a different customer");
  }
}

export const serviceRequestsService = createSimpleService({
  resource: "service_requests",
  label: "Service request",
  repo: serviceRepo,
  closedStatus: "cancelled",
  // Installers and customers only see tickets assigned to them.
  assignedOnly: { seesAll: (role) => role === "admin" || role === "sales_manager" || role === "engineer" || role === "supervisor" },
  filter: (q: ServiceListQuery) =>
    and(
      q.status ? eq(serviceRequests.status, q.status) : undefined,
      q.priority ? eq(serviceRequests.priority, q.priority) : undefined,
      q.category ? eq(serviceRequests.category, q.category) : undefined,
      q.projectId ? eq(serviceRequests.projectId, q.projectId) : undefined,
    ),
  decorate: (actor, rows) => withLinkNames(actor, rows),
  async prepareCreate(actor, input) {
    await checkRefs(actor, input);
    return { ...input, number: await yearNumber(getDb(), actor.tenantId, "SR"), createdBy: actor.userId, ...stampStatus(input.status, undefined, RULES) };
  },
  async prepareUpdate(actor, input, row) {
    await checkRefs(actor, input);
    return { ...input, ...stampStatus(input.status, row, RULES) };
  },
});
