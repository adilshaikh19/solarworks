import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { applyMove } from "../inventory/stock";
import { statusAfterReceipt } from "./calc";
import { purchaseOrders } from "./schema";
import { findPo, purchaseOrdersService } from "./service";
import type { ReceiveInput } from "./validators";
import { and, eq } from "drizzle-orm";

/** Books received goods: one stock-in movement per line and the PO status, in one transaction. */
export async function receiveGoods(actor: Actor, id: string, input: ReceiveInput) {
  assertCan(actor, "purchase_orders", "update");
  assertCan(actor, "inventory", "update");
  await findPo(actor, id);

  await getDb().transaction(async (tx) => {
    const [po] = await tx.select().from(purchaseOrders).where(and(eq(purchaseOrders.tenantId, actor.tenantId), eq(purchaseOrders.id, id))).for("update");
    if (!po) throw errors.notFound("Purchase order not found");
    if (po.status !== "issued" && po.status !== "partially_received") throw errors.badRequest("Issue the purchase order before receiving goods");

    const items = po.items.map((l) => ({ ...l }));
    for (const { index, quantity } of input.lines) {
      const line = items[index];
      if (!line) throw errors.badRequest("Unknown line");
      if (quantity > line.quantity - line.receivedQty + 1e-9) throw errors.badRequest(`${line.description}: only ${line.quantity - line.receivedQty} still due`);
      line.receivedQty += quantity;
      await applyMove(tx, actor, line.itemId, {
        type: "in", quantity, unitCost: line.unitPrice, reason: `Received against ${po.number}`, referenceType: "purchase_order", referenceId: po.id,
      });
    }
    await tx.update(purchaseOrders).set({ items, status: statusAfterReceipt(items) }).where(eq(purchaseOrders.id, id));
  });
  return purchaseOrdersService.get(actor, id);
}
