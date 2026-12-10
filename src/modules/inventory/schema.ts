import { index, numeric, pgEnum, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { users } from "../users/schema";
import { ITEM_STATUSES, MOVEMENT_REFERENCES, MOVEMENT_TYPES } from "./constants";

export const inventoryStatus = pgEnum("inventory_status", ITEM_STATUSES);
export const movementType = pgEnum("movement_type", MOVEMENT_TYPES);
export const movementReference = pgEnum("movement_reference", MOVEMENT_REFERENCES);

const qty = (name: string) => numeric(name, { precision: 14, scale: 3, mode: "number" }).notNull().default(0);
const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" }).notNull().default(0);

export const inventoryItems = pgTable(
  "inventory_items",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    sku: text("sku").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull().default("General"),
    unit: text("unit").notNull().default("pcs"),
    currentStock: qty("current_stock"),
    reorderLevel: qty("reorder_level"),
    location: text("location"),
    vendor: text("vendor"),
    costPrice: money("cost_price"),
    sellingPrice: money("selling_price"),
    status: inventoryStatus("status").notNull().default("active"),
    description: text("description"),
    ...timestamps(),
  },
  (t) => [uniqueIndex("inventory_sku_idx").on(t.tenantId, t.sku), index("inventory_tenant_category_idx").on(t.tenantId, t.category)],
);

/** Every change to `currentStock` writes one row here (append-only). */
export const stockMovements = pgTable(
  "stock_movements",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    itemId: uuid("item_id").notNull().references(() => inventoryItems.id, { onDelete: "restrict" }),
    type: movementType("type").notNull(),
    quantity: qty("quantity"),
    previousStock: qty("previous_stock"),
    newStock: qty("new_stock"),
    reason: text("reason"),
    referenceType: movementReference("reference_type").notNull().default("manual"),
    referenceId: text("reference_id"),
    unitCost: money("unit_cost"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [index("stock_movements_item_idx").on(t.itemId, t.createdAt)],
);
