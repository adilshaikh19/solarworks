import { and, count, desc, eq } from "drizzle-orm";
import { toPage } from "@/core/crud/pagination";
import { getDb } from "@/core/db/client";
import { yearNumber } from "@/core/db/counters";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activityService } from "../activity/service";
import { inventoryItems } from "../inventory/schema";
import { projectsService } from "../projects/service";
import { vendors } from "../vendors/schema";
import { boqTotals, orderQuantity, effectiveCost, type BoqLine } from "./calc";
import { NEXT_STATUS } from "./constants";
import { boqs } from "./schema";
import type { BoqListQuery, BoqPoInput, CreateBoqInput, UpdateBoqInput } from "./validators";
import { purchaseOrdersService } from "../purchase-orders/service";

const mine = (actor: Actor, id: string) => and(eq(boqs.tenantId, actor.tenantId), eq(boqs.id, id));
const log = (actor: Actor, projectId: string, body: string) => activityService.log(actor, { entityType: "project", entityId: projectId, kind: "updated", body });

async function find(actor: Actor, id: string) {
  assertCan(actor, "boq", "read");
  const [row] = await getDb().select().from(boqs).where(mine(actor, id));
  if (!row) throw errors.notFound("BOQ not found");
  await projectsService.find(actor, row.projectId); // must be able to see the project
  return row;
}

/** Items and vendors must exist in this tenant; planned cost defaults to the item's cost price. */
async function buildLines(actor: Actor, input: CreateBoqInput["items"]): Promise<BoqLine[]> {
  const db = getDb();
  const items = new Map((await db.select().from(inventoryItems).where(eq(inventoryItems.tenantId, actor.tenantId))).map((i) => [i.id, i]));
  const vendorIds = new Set((await db.select({ id: vendors.id }).from(vendors).where(eq(vendors.tenantId, actor.tenantId))).map((v) => v.id));
  return input.map((l) => {
    const item = items.get(l.itemId);
    if (!item) throw errors.badRequest("One of the items does not exist");
    if (l.vendorId && !vendorIds.has(l.vendorId)) throw errors.badRequest("Unknown vendor");
    return {
      itemId: l.itemId, description: l.description || item.name, unit: item.unit, quantity: l.quantity, wastagePercent: l.wastagePercent,
      plannedUnitCost: l.plannedUnitCost ?? item.costPrice, approvedUnitCost: l.approvedUnitCost, vendorId: l.vendorId ?? null, notes: l.notes ?? null,
    };
  });
}

export const boqService = {
  async list(actor: Actor, q: BoqListQuery) {
    assertCan(actor, "boq", "read");
    if (q.projectId) await projectsService.find(actor, q.projectId);
    const where = and(eq(boqs.tenantId, actor.tenantId), q.projectId ? eq(boqs.projectId, q.projectId) : undefined, q.status ? eq(boqs.status, q.status) : undefined);
    const db = getDb();
    const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(boqs).where(where);
    const rows = await db.select().from(boqs).where(where).orderBy(desc(boqs.createdAt)).limit(q.pageSize).offset((q.page - 1) * q.pageSize);
    return toPage(rows, total, q);
  },

  get: (actor: Actor, id: string) => find(actor, id),

  async create(actor: Actor, input: CreateBoqInput) {
    assertCan(actor, "boq", "create");
    const project = await projectsService.find(actor, input.projectId);
    const items = await buildLines(actor, input.items);
    const [row] = await getDb().insert(boqs).values({
      tenantId: actor.tenantId, number: await yearNumber(getDb(), actor.tenantId, "BOQ"), projectId: project.id,
      title: input.title ?? `${project.name} BOQ`, notes: input.notes, items, ...boqTotals(items), createdBy: actor.userId,
    }).returning();
    await log(actor, project.id, `BOQ ${row!.number} created`);
    return row!;
  },

  async update(actor: Actor, id: string, input: UpdateBoqInput) {
    assertCan(actor, "boq", "update");
    const row = await find(actor, id);
    if (row.status !== "draft" && row.status !== "review") throw errors.badRequest("Approved BOQs are frozen. Make a revision to change them.");
    const items = input.items ? await buildLines(actor, input.items) : undefined;
    const [updated] = await getDb().update(boqs).set({ title: input.title, notes: input.notes, ...(items && { items, ...boqTotals(items) }) }).where(mine(actor, id)).returning();
    return updated!;
  },

  /** draft → review → approved → issued. Approval is for admins and engineers. */
  async advance(actor: Actor, id: string) {
    assertCan(actor, "boq", "update");
    const row = await find(actor, id);
    const next = NEXT_STATUS[row.status as keyof typeof NEXT_STATUS];
    if (!next) throw errors.badRequest("This BOQ is already issued");
    if (row.items.length === 0) throw errors.badRequest("Add at least one line first");
    if (next === "approved" && actor.role !== "admin" && actor.role !== "engineer") throw errors.forbidden("Only an admin or engineer can approve a BOQ");
    const [updated] = await getDb().update(boqs).set({ status: next }).where(mine(actor, id)).returning();
    await log(actor, row.projectId, `BOQ ${row.number} moved to ${next}`);
    return updated!;
  },

  /** A new draft copy with the next version number; the old one stays as it was. */
  async revise(actor: Actor, id: string) {
    assertCan(actor, "boq", "create");
    const row = await find(actor, id);
    const [, minor = "0"] = row.version.replace("v", "").split(".");
    const [copy] = await getDb().insert(boqs).values({
      tenantId: actor.tenantId, number: await yearNumber(getDb(), actor.tenantId, "BOQ"), projectId: row.projectId, title: row.title,
      version: `v1.${Number(minor) + 1}`, revisionOf: row.id, items: row.items, materialCost: row.materialCost, wastageCost: row.wastageCost,
      totalCost: row.totalCost, notes: row.notes, createdBy: actor.userId,
    }).returning();
    await log(actor, row.projectId, `BOQ ${copy!.number} created as a revision of ${row.number}`);
    return copy!;
  },

  async remove(actor: Actor, id: string) {
    assertCan(actor, "boq", "delete");
    const row = await find(actor, id);
    if (row.status !== "draft") throw errors.badRequest("Only draft BOQs can be deleted");
    await getDb().delete(boqs).where(mine(actor, id));
    return { id };
  },

  /** Draft purchase order for the chosen lines (wastage included), priced at the approved cost. */
  async createPo(actor: Actor, id: string, input: BoqPoInput) {
    assertCan(actor, "purchase_orders", "create");
    const row = await find(actor, id);
    if (row.status !== "approved" && row.status !== "issued") throw errors.badRequest("Approve the BOQ before ordering from it");
    const chosen = input.lines.length ? input.lines.map((i) => row.items[i]).filter((l): l is BoqLine => !!l) : row.items;
    if (chosen.length === 0) throw errors.badRequest("Select at least one line");
    const po = await purchaseOrdersService.create(actor, {
      vendorId: input.vendorId, projectId: row.projectId, expectedDate: input.expectedDate, shipping: input.shipping, notes: input.notes ?? `Raised from ${row.number}`,
      items: chosen.map((l) => ({ itemId: l.itemId, description: l.description, quantity: orderQuantity(l), unitPrice: effectiveCost(l), taxPercent: input.taxPercent })),
    });
    await log(actor, row.projectId, `Purchase order ${po.number} raised from ${row.number}`);
    return po;
  },
};
