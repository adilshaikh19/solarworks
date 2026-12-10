import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { nextNumber } from "@/core/db/counters";
import { toPage } from "@/core/crud/pagination";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { inventoryItems } from "../inventory/schema";
import { projectsService } from "../projects/service";
import { vendors } from "../vendors/schema";
import { poTotals, type PoLine } from "./calc";
import { purchaseOrders } from "./schema";
import type { CreatePoInput, PoListQuery, UpdatePoInput } from "./validators";

const mine = (actor: Actor, id: string) => and(eq(purchaseOrders.tenantId, actor.tenantId), eq(purchaseOrders.id, id));

export async function findPo(actor: Actor, id: string) {
  assertCan(actor, "purchase_orders", "read");
  const [row] = await getDb().select().from(purchaseOrders).where(mine(actor, id));
  if (!row) throw errors.notFound("Purchase order not found");
  return row;
}

/** Turns request lines into stored lines: items must exist in this tenant, totals are computed here. */
async function buildLines(actor: Actor, input: CreatePoInput["items"], shipping: number) {
  const ids = [...new Set(input.map((l) => l.itemId))];
  const found = await getDb().select().from(inventoryItems).where(eq(inventoryItems.tenantId, actor.tenantId));
  const byId = new Map(found.filter((i) => ids.includes(i.id)).map((i) => [i.id, i]));
  if (byId.size !== ids.length) throw errors.badRequest("One of the items does not exist");
  const totals = poTotals(input, shipping);
  const items: PoLine[] = input.map((l, n) => {
    const item = byId.get(l.itemId)!;
    return {
      itemId: l.itemId, description: l.description || item.name, unit: item.unit, quantity: l.quantity,
      receivedQty: 0, unitPrice: l.unitPrice, taxPercent: l.taxPercent, lineTotal: totals.lineTotals[n]!,
    };
  });
  return { items, subTotal: totals.subTotal, taxTotal: totals.taxTotal, grandTotal: totals.grandTotal };
}

const withNames = async (actor: Actor, rows: (typeof purchaseOrders.$inferSelect)[]) => {
  const found = await getDb().select({ id: vendors.id, name: vendors.name }).from(vendors).where(eq(vendors.tenantId, actor.tenantId));
  const names = new Map(found.map((v) => [v.id, v.name]));
  return rows.map((r) => ({ ...r, vendorName: names.get(r.vendorId) ?? null }));
};

export const purchaseOrdersService = {
  async list(actor: Actor, q: PoListQuery) {
    assertCan(actor, "purchase_orders", "read");
    const where = and(
      eq(purchaseOrders.tenantId, actor.tenantId),
      q.status ? eq(purchaseOrders.status, q.status) : undefined,
      q.vendorId ? eq(purchaseOrders.vendorId, q.vendorId) : undefined,
      q.projectId ? eq(purchaseOrders.projectId, q.projectId) : undefined,
      q.search ? or(ilike(purchaseOrders.number, `%${q.search}%`), ilike(purchaseOrders.notes, `%${q.search}%`)) : undefined,
    );
    const db = getDb();
    const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(purchaseOrders).where(where);
    const rows = await db.select().from(purchaseOrders).where(where).orderBy(desc(purchaseOrders.createdAt)).limit(q.pageSize).offset((q.page - 1) * q.pageSize);
    return toPage(await withNames(actor, rows), total, q);
  },

  async get(actor: Actor, id: string) {
    return (await withNames(actor, [await findPo(actor, id)]))[0]!;
  },

  async create(actor: Actor, input: CreatePoInput) {
    assertCan(actor, "purchase_orders", "create");
    const [vendor] = await getDb().select().from(vendors).where(and(eq(vendors.tenantId, actor.tenantId), eq(vendors.id, input.vendorId)));
    if (!vendor) throw errors.badRequest("Vendor not found");
    if (input.projectId) await projectsService.find(actor, input.projectId);
    const shipping = input.shipping ?? 0;
    const lines = await buildLines(actor, input.items, shipping);
    return getDb().transaction(async (tx) => {
      const number = `PO-${String(await nextNumber(tx, actor.tenantId, "purchase_order")).padStart(5, "0")}`;
      const [row] = await tx
        .insert(purchaseOrders)
        .values({
          tenantId: actor.tenantId, number, vendorId: vendor.id, projectId: input.projectId, expectedDate: input.expectedDate,
          shipping, notes: input.notes, createdBy: actor.userId, ...lines,
        })
        .returning();
      return { ...row!, vendorName: vendor.name };
    });
  },

  async update(actor: Actor, id: string, input: UpdatePoInput) {
    assertCan(actor, "purchase_orders", "update");
    const row = await findPo(actor, id);
    if (row.status !== "draft") throw errors.badRequest("Only draft purchase orders can be edited");
    const { items, ...rest } = input;
    const shipping = input.shipping ?? row.shipping;
    const lines = items ? await buildLines(actor, items, shipping) : undefined;
    const totals = lines ?? { grandTotal: Math.round((row.subTotal + row.taxTotal + shipping) * 100) / 100 };
    await getDb().update(purchaseOrders).set({ ...rest, ...totals }).where(mine(actor, id));
    return this.get(actor, id);
  },

  async issue(actor: Actor, id: string) {
    assertCan(actor, "purchase_orders", "update");
    const row = await findPo(actor, id);
    if (row.status !== "draft") throw errors.badRequest("Only draft purchase orders can be issued");
    await getDb().update(purchaseOrders).set({ status: "issued" }).where(mine(actor, id));
    return this.get(actor, id);
  },

  async cancel(actor: Actor, id: string) {
    assertCan(actor, "purchase_orders", "update");
    const row = await findPo(actor, id);
    if (row.status === "cancelled") return this.get(actor, id);
    if (row.items.some((l) => l.receivedQty > 0)) throw errors.badRequest("Goods were already received against this order");
    await getDb().update(purchaseOrders).set({ status: "cancelled" }).where(mine(actor, id));
    return this.get(actor, id);
  },

  async remove(actor: Actor, id: string) {
    assertCan(actor, "purchase_orders", "delete");
    const row = await findPo(actor, id);
    if (row.status !== "draft") throw errors.badRequest("Only draft purchase orders can be deleted. Cancel it instead.");
    await getDb().delete(purchaseOrders).where(mine(actor, id));
    return { id };
  },
};
