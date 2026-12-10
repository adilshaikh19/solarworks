import { and, desc, eq, lte, ne, sql } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { createSimpleService } from "@/core/crud/simple-service";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { inventoryItems, stockMovements } from "./schema";
import { applyMove } from "./stock";
import type { ItemsListQuery, MovementInput } from "./validators";

export const itemsRepo = createRepository(inventoryItems, {
  searchColumns: [inventoryItems.name, inventoryItems.sku, inventoryItems.category, inventoryItems.vendor],
  sortable: { name: inventoryItems.name, sku: inventoryItems.sku, stock: inventoryItems.currentStock, createdAt: inventoryItems.createdAt },
  defaultSort: inventoryItems.createdAt,
});

const lowStock = lte(inventoryItems.currentStock, inventoryItems.reorderLevel);

const base = createSimpleService({
  resource: "inventory",
  label: "Item",
  repo: itemsRepo,
  filter: (q: ItemsListQuery) =>
    and(
      q.status ? eq(inventoryItems.status, q.status) : undefined,
      q.category ? eq(inventoryItems.category, q.category) : undefined,
      q.lowStock === "true" ? and(lowStock, ne(inventoryItems.reorderLevel, 0)) : undefined,
    ),
});

export const inventoryService = {
  ...base,

  /** Creates the item; an opening stock becomes its first movement so history always adds up. */
  async create(actor: Actor, input: Parameters<typeof base.create>[1] & { openingStock?: number }) {
    assertCan(actor, "inventory", "create");
    const { openingStock, ...values } = input;
    return getDb().transaction(async (tx) => {
      const [item] = await tx.insert(inventoryItems).values({ ...values, tenantId: actor.tenantId }).returning();
      if (openingStock) await applyMove(tx, actor, item!.id, { type: "in", quantity: openingStock, reason: "Opening stock" });
      return { ...item!, currentStock: openingStock ?? 0 };
    });
  },

  async move(actor: Actor, id: string, input: MovementInput) {
    assertCan(actor, "inventory", "update");
    await base.find(actor, id);
    return getDb().transaction((tx) => applyMove(tx, actor, id, input));
  },

  async movements(actor: Actor, id: string) {
    assertCan(actor, "inventory", "read");
    await base.find(actor, id);
    return getDb()
      .select()
      .from(stockMovements)
      .where(and(eq(stockMovements.tenantId, actor.tenantId), eq(stockMovements.itemId, id)))
      .orderBy(desc(stockMovements.createdAt))
      .limit(100);
  },

  /** Numbers for the cards above the list. */
  async summary(actor: Actor) {
    assertCan(actor, "inventory", "read");
    const [row] = await getDb()
      .select({
        items: sql<number>`count(*)::int`,
        low: sql<number>`count(*) filter (where ${inventoryItems.reorderLevel} > 0 and ${lowStock})::int`,
        out: sql<number>`count(*) filter (where ${inventoryItems.currentStock} = 0)::int`,
        value: sql<number>`coalesce(sum(${inventoryItems.currentStock} * ${inventoryItems.costPrice}), 0)::float8`,
      })
      .from(inventoryItems)
      .where(and(eq(inventoryItems.tenantId, actor.tenantId), eq(inventoryItems.status, "active")));
    return row!;
  },
};
