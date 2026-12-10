import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import type { Actor } from "@/core/rbac/roles";
import { assertAssignee, withAssigneeNames } from "../contacts/assignees";
import { projects } from "../projects/schema";
import { projectsService } from "../projects/service";

type Linked = { assignedTo: string | null; projectId: string | null };

/** Adds `assigneeName` and `projectName` to rows for display. */
export async function withLinkNames<R extends Linked>(actor: Actor, rows: R[]) {
  const named = await withAssigneeNames(actor.tenantId, rows);
  const ids = [...new Set(rows.flatMap((r) => (r.projectId ? [r.projectId] : [])))];
  const found = ids.length
    ? await getDb().select({ id: projects.id, name: projects.name }).from(projects).where(and(eq(projects.tenantId, actor.tenantId), inArray(projects.id, ids)))
    : [];
  const names = new Map(found.map((p) => [p.id, p.name]));
  return named.map((r) => ({ ...r, projectName: (r.projectId && names.get(r.projectId)) || null }));
}

/** The assignee and project on a request must belong to this tenant (and the project be visible to the actor). */
export async function assertLinks(actor: Actor, input: { assignedTo?: string | null; projectId?: string | null }) {
  if (input.assignedTo) await assertAssignee(actor.tenantId, input.assignedTo);
  if (input.projectId) await projectsService.find(actor, input.projectId);
}

/**
 * Sets `startedAt` the first time a record enters a "started" status and
 * `completedAt` when it enters a "finished" one (cleared again if it reopens).
 */
export function stampStatus(
  status: string | undefined,
  row: { startedAt: Date | null; completedAt: Date | null } | undefined,
  rules: { started: readonly string[]; finished: readonly string[] },
) {
  if (!status) return {};
  const now = new Date();
  return {
    ...(rules.started.includes(status) && !row?.startedAt && { startedAt: now }),
    completedAt: rules.finished.includes(status) ? (row?.completedAt ?? now) : null,
  };
}
