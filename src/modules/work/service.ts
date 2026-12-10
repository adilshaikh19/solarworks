import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activityService } from "../activity/service";
import { assertAssignee, withAssigneeNames } from "../contacts/assignees";
import { assertParent } from "../contacts/parent-access";
import type { WorkKind } from "./constants";
import { parentNames } from "./list";
import { surveys } from "./schema";
import { surveySchema, type Parent } from "./validators";

const KINDS = {
  surveys: { table: surveys, schema: surveySchema, label: "Site survey" },
} as const;

// Both tables share the work columns; typed as one of them so queries stay readable.
const tableOf = (kind: WorkKind) => KINDS[kind].table as typeof surveys;

async function find(actor: Actor, kind: WorkKind, id: string) {
  const t = tableOf(kind);
  const [row] = await getDb().select().from(t).where(and(eq(t.tenantId, actor.tenantId), eq(t.id, id)));
  if (!row) throw errors.notFound(`${KINDS[kind].label} not found`);
  await assertParent(actor, row);
  return row;
}

/** Surveys and designs: same behaviour, different columns. */
export const workService = {
  async get(actor: Actor, kind: WorkKind, id: string) {
    assertCan(actor, kind, "read");
    const row = await find(actor, kind, id);
    const [withAssignee] = await withAssigneeNames(actor.tenantId, [row]);
    const names = await parentNames(actor.tenantId, [row]);
    return { ...withAssignee!, parentName: names.get(`${row.entityType}:${row.entityId}`) ?? null };
  },

  async list(actor: Actor, kind: WorkKind, parent: Parent) {
    assertCan(actor, kind, "read");
    await assertParent(actor, parent);
    const t = tableOf(kind);
    const rows = await getDb()
      .select()
      .from(t)
      .where(and(eq(t.tenantId, actor.tenantId), eq(t.entityType, parent.entityType), eq(t.entityId, parent.entityId)))
      .orderBy(desc(t.createdAt));
    return withAssigneeNames(actor.tenantId, rows);
  },

  async create(actor: Actor, kind: WorkKind, parent: Parent, body: unknown) {
    assertCan(actor, kind, "create");
    await assertParent(actor, parent);
    const input = KINDS[kind].schema.parse(body);
    const assignedTo = input.assignedTo ?? actor.userId;
    await assertAssignee(actor.tenantId, assignedTo);
    const [row] = await getDb()
      .insert(tableOf(kind))
      .values({ ...input, ...parent, assignedTo, tenantId: actor.tenantId, createdBy: actor.userId } as never)
      .returning({ id: tableOf(kind).id });
    await activityService.log(actor, { ...parent, kind: "created", body: `${KINDS[kind].label} added` });
    return row;
  },

  async update(actor: Actor, kind: WorkKind, id: string, body: unknown) {
    assertCan(actor, kind, "update");
    const before = await find(actor, kind, id);
    const input = KINDS[kind].schema.parse(body);
    if (input.assignedTo) await assertAssignee(actor.tenantId, input.assignedTo);
    const t = tableOf(kind);
    await getDb().update(t).set(input as never).where(and(eq(t.tenantId, actor.tenantId), eq(t.id, id)));
    const status = input.status && input.status !== before.status ? `: ${before.status} → ${input.status}` : "";
    const { entityType, entityId } = before;
    await activityService.log(actor, { entityType, entityId, kind: "updated", body: `${KINDS[kind].label} updated${status}` });
    return { id };
  },
};
