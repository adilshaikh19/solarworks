import { and, eq } from "drizzle-orm";
import type { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import type { Actor } from "@/core/rbac/roles";
import { inventoryItems, stockMovements } from "./schema";

type Db = Pick<ReturnType<typeof getDb>, "select" | "insert" | "update">;
export type Move = {
  type: "in" | "out" | "adjustment";
  quantity: number;
  reason?: string | null;
  unitCost?: number;
  referenceType?: "manual" | "purchase_order" | "project";
  referenceId?: string;
};

const round3 = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Applies one stock movement. Must run inside a transaction: the item row is locked, so two
 * simultaneous moves cannot both read the same stock. Refuses to go below zero.
 */
export async function applyMove(tx: Db, actor: Actor, itemId: string, move: Move) {
  const [item] = await tx
    .select()
    .from(inventoryItems)
    .where(and(eq(inventoryItems.tenantId, actor.tenantId), eq(inventoryItems.id, itemId)))
    .for("update");
  if (!item) throw errors.notFound("Item not found");

  if (move.type !== "adjustment" && !(move.quantity > 0)) throw errors.badRequest("Quantity must be more than zero");
  const next = move.type === "in" ? item.currentStock + move.quantity : move.type === "out" ? item.currentStock - move.quantity : move.quantity;
  if (next < 0) throw errors.badRequest(`Only ${item.currentStock} ${item.unit} in stock`);
  const newStock = round3(next);

  await tx.update(inventoryItems).set({ currentStock: newStock }).where(eq(inventoryItems.id, itemId));
  const [row] = await tx
    .insert(stockMovements)
    .values({
      tenantId: actor.tenantId, itemId, type: move.type, quantity: move.quantity, previousStock: item.currentStock, newStock,
      reason: move.reason, unitCost: move.unitCost ?? item.costPrice, referenceType: move.referenceType ?? "manual",
      referenceId: move.referenceId, createdBy: actor.userId,
    })
    .returning();
  return { movement: row!, item: { ...item, currentStock: newStock } };
}
