import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { ITEM_STATUSES, MOVEMENT_TYPES } from "./constants";

const amount = z.coerce.number().min(0).max(1e11);

// No `.default()`: the update schema is `.partial()` of this one. Stock itself changes only through movements.
export const createItemSchema = z.object({
  sku: z.string().trim().min(1, "Enter a SKU").max(60).transform((v) => v.toUpperCase()),
  name: z.string().trim().min(2, "Enter a name").max(160),
  category: z.string().trim().min(1).max(60).optional(),
  unit: z.string().trim().min(1).max(40).optional(),
  reorderLevel: amount.optional(),
  location: optionalText(80),
  vendor: optionalText(120),
  costPrice: amount.optional(),
  sellingPrice: amount.optional(),
  status: z.enum(ITEM_STATUSES).optional(),
  description: optionalText(500),
  /** Opening stock, recorded as a movement. */
  openingStock: amount.optional(),
});
export const updateItemSchema = createItemSchema.omit({ openingStock: true }).partial();

export const itemsListQuerySchema = listQuerySchema.extend({
  status: z.enum(ITEM_STATUSES).optional(),
  category: z.string().optional(),
  lowStock: z.enum(["true", "false"]).optional(),
});
export type ItemsListQuery = z.infer<typeof itemsListQuerySchema>;

export const movementSchema = z.object({
  type: z.enum(MOVEMENT_TYPES),
  /** in/out: amount moved (> 0). adjustment: the new counted stock (>= 0). */
  quantity: z.coerce.number().min(0).max(1e9),
  reason: optionalText(200),
  unitCost: amount.optional(),
});
export type MovementInput = z.infer<typeof movementSchema>;
