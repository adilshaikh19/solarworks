import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { listQuerySchema, toPage } from "@/core/crud/pagination";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { parentNames } from "../work/list";
import { PROPOSAL_STATUSES } from "./constants";
import { proposals } from "./schema";

export const proposalsAllQuerySchema = listQuerySchema.extend({
  status: z.enum(PROPOSAL_STATUSES).optional(),
  entityType: z.enum(["lead", "customer"]).optional(),
});

/** Every proposal in the company (sales executives: only the ones they created), with who it is for. */
export async function listAllProposals(actor: Actor, q: z.infer<typeof proposalsAllQuerySchema>) {
  assertCan(actor, "proposals", "read");
  const where = and(
    eq(proposals.tenantId, actor.tenantId),
    q.status ? eq(proposals.status, q.status) : undefined,
    q.entityType ? eq(proposals.entityType, q.entityType) : undefined,
    actor.role === "sales_executive" ? eq(proposals.createdBy, actor.userId) : undefined,
  );
  const db = getDb();
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(proposals).where(where);
  const rows = await db.select().from(proposals).where(where).orderBy(desc(proposals.createdAt)).limit(q.pageSize).offset((q.page - 1) * q.pageSize);
  const names = await parentNames(actor.tenantId, rows);
  return toPage(rows.map((r) => ({ ...r, config: undefined, parentName: names.get(`${r.entityType}:${r.entityId}`) ?? null })), total, q);
}
