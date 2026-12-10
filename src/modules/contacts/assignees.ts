import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { users } from "../users/schema";

/** Active users of a tenant, for "Assigned to" pickers. */
export function listAssignees(tenantId: string) {
  return getDb()
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(and(eq(users.tenantId, tenantId), eq(users.isActive, true)))
    .orderBy(asc(users.name));
}

/** Stops a record being assigned to another tenant's (or a disabled) user. */
export async function assertAssignee(tenantId: string, userId: string) {
  const all = await listAssignees(tenantId);
  if (!all.some((u) => u.id === userId)) throw errors.badRequest("Unknown assignee");
}

export async function withAssigneeNames<R extends { assignedTo: string | null }>(tenantId: string, rows: R[]) {
  const ids = [...new Set(rows.flatMap((r) => (r.assignedTo ? [r.assignedTo] : [])))];
  const found = ids.length
    ? await getDb()
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(and(eq(users.tenantId, tenantId), inArray(users.id, ids)))
    : [];
  const names = new Map(found.map((u) => [u.id, u.name]));
  return rows.map((r) => ({ ...r, assigneeName: (r.assignedTo && names.get(r.assignedTo)) || null }));
}
