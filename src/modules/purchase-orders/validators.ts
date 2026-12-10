import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { PO_STATUSES } from "./constants";

export const poLineSchema = z.object({
  itemId: z.uuid(),
  description: z.string().trim().max(200).optional(),
  quantity: z.coerce.number().positive().max(1e9),
  unitPrice: z.coerce.number().min(0).max(1e9),
  taxPercent: z.coerce.number().min(0).max(100).default(0),
});

const date = z.union([z.literal(""), z.iso.date()]).transform((v) => v || null).nullable().optional();

export const createPoSchema = z.object({
  vendorId: z.uuid(),
  projectId: z.uuid().optional(),
  expectedDate: date,
  shipping: z.coerce.number().min(0).max(1e9).optional(),
  notes: optionalText(1000),
  items: z.array(poLineSchema).min(1, "Add at least one item").max(200),
});
export const updatePoSchema = createPoSchema.omit({ vendorId: true }).partial();

export const receiveSchema = z.object({
  lines: z.array(z.object({ index: z.number().int().min(0), quantity: z.coerce.number().positive().max(1e9) })).min(1),
});

export const poListQuerySchema = listQuerySchema.extend({
  status: z.enum(PO_STATUSES).optional(),
  vendorId: z.uuid().optional(),
  projectId: z.uuid().optional(),
});
export type CreatePoInput = z.infer<typeof createPoSchema>;
export type UpdatePoInput = z.infer<typeof updatePoSchema>;
export type ReceiveInput = z.infer<typeof receiveSchema>;
export type PoListQuery = z.infer<typeof poListQuerySchema>;
