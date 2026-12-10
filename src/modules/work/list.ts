import { and, count, desc, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/core/db/client";
import { listQuerySchema, toPage } from "@/core/crud/pagination";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import type { EntityType } from "../activity/constants";
import { withAssigneeNames } from "../contacts/assignees";
import { customers } from "../customers/schema";
import { leads } from "../leads/schema";
import { projects } from "../projects/schema";
import { SURVEY_STATUSES, type WorkKind } from "./constants";
import { surveys } from "./schema";

export const workListQuerySchema = listQuerySchema.extend({ status: z.string().optional() });
type WorkListQuery = z.infer<typeof workListQuerySchema>;

const TABLES = { surveys } as const;
const STATUSES = { surveys: SURVEY_STATUSES } as const;
const PARENTS = { lead: leads, customer: customers, project: projects } as const;

/** Names of the records the rows hang off, so the list can say "for whom". */
export async function parentNames(tenantId: string, rows: { entityType: EntityType; entityId: string }[]) {
  const names = new Map<string, string>();
  for (const type of Object.keys(PARENTS) as (keyof typeof PARENTS)[]) {
    const ids = rows.filter((r) => r.entityType === type).map((r) => r.entityId);
    if (!ids.length) continue;
    const t = PARENTS[type];
    const found = await getDb().select({ id: t.id, name: t.name }).from(t).where(and(eq(t.tenantId, tenantId), inArray(t.id, ids)));
    for (const f of found) names.set(`${type}:${f.id}`, f.name);
  }
  return names;
}

/**
 * Every survey/design the actor may see. Roles that only see their own records
 * (sales executives) get the rows assigned to or created by them.
 */
export async function listAllWork(actor: Actor, kind: WorkKind, q: WorkListQuery) {
  assertCan(actor, kind, "read");
  const t = TABLES[kind];
  const valid = (STATUSES[kind] as readonly string[]).includes(q.status ?? "");
  const where = and(
    eq(t.tenantId, actor.tenantId),
    valid ? eq(t.status, q.status as never) : undefined,
    actor.role === "sales_executive" ? or(eq(t.assignedTo, actor.userId), eq(t.createdBy, actor.userId)) : undefined,
  );
  const db = getDb();
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(t as typeof surveys).where(where);
  const rows = await db
    .select()
    .from(t as typeof surveys)
    .where(where)
    .orderBy(desc(t.createdAt))
    .limit(q.pageSize)
    .offset((q.page - 1) * q.pageSize);
  const names = await parentNames(actor.tenantId, rows);
  const items = (await withAssigneeNames(actor.tenantId, rows)).map((r) => ({ ...r, parentName: names.get(`${r.entityType}:${r.entityId}`) ?? null }));
  return toPage(items, total, q);
}
