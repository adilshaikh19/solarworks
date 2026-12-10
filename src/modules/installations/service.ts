import { and, eq } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { createSimpleService } from "@/core/crud/simple-service";
import { getDb } from "@/core/db/client";
import { yearNumber } from "@/core/db/counters";
import { assertLinks, stampStatus, withLinkNames } from "../ops/helpers";
import { emptyReadiness, readinessPercent } from "./readiness";
import { installations, type ChecklistItem, type Readiness } from "./schema";
import type { InstallationsListQuery } from "./validators";

export const installationsRepo = createRepository(installations, {
  searchColumns: [installations.title, installations.number],
  sortable: { plannedStart: installations.plannedStart, createdAt: installations.createdAt },
  defaultSort: installations.createdAt,
});

const RULES = { started: ["in_progress"], finished: ["completed"] } as const;
type Gates = Partial<Readiness> | undefined;

export const installationsService = createSimpleService({
  resource: "installations",
  label: "Work order",
  repo: installationsRepo,
  closedStatus: "cancelled",
  // Supervisors and installers see only the work orders assigned to them.
  assignedOnly: { seesAll: (role) => role === "admin" || role === "sales_manager" || role === "engineer" },
  filter: (q: InstallationsListQuery) => and(q.status ? eq(installations.status, q.status) : undefined, q.projectId ? eq(installations.projectId, q.projectId) : undefined),
  decorate: (actor, rows) => withLinkNames(actor, rows),
  async prepareCreate(actor, input) {
    await assertLinks(actor, input);
    const readiness = { ...emptyReadiness(), ...(input.readiness as Gates) };
    const checklist = (input.checklist ?? []) as ChecklistItem[];
    return {
      ...input, readiness, checklist, readinessPercent: readinessPercent(readiness, checklist),
      number: await yearNumber(getDb(), actor.tenantId, "WO"), createdBy: actor.userId, ...stampStatus(input.status, undefined, RULES),
    };
  },
  async prepareUpdate(actor, input, row) {
    await assertLinks(actor, input);
    const readiness = { ...row.readiness, ...(input.readiness as Gates) };
    const checklist = (input.checklist ?? row.checklist) as ChecklistItem[];
    return { ...input, readiness, checklist, readinessPercent: readinessPercent(readiness, checklist), ...stampStatus(input.status, row, RULES) };
  },
});
