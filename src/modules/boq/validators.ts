import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { BOQ_STATUSES } from "./constants";

export const boqLineSchema = z.object({
  itemId: z.uuid(),
  description: z.string().trim().max(200).optional(),
  quantity: z.coerce.number().positive().max(1e9),
  wastagePercent: z.coerce.number().min(0).max(100).default(0),
  plannedUnitCost: z.coerce.number().min(0).max(1e9).optional(),
  approvedUnitCost: z.coerce.number().min(0).max(1e9).default(0),
  vendorId: z.union([z.literal(""), z.uuid()]).transform((v) => v || null).nullable().optional(),
  notes: optionalText(300),
});

export const createBoqSchema = z.object({
  projectId: z.uuid(),
  title: z.string().trim().min(2).max(160).optional(),
  notes: optionalText(1000),
  items: z.array(boqLineSchema).max(300).default([]),
});
// No default on items here: a PATCH without `items` must leave the lines alone.
export const updateBoqSchema = createBoqSchema.omit({ projectId: true, items: true }).partial().extend({ items: z.array(boqLineSchema).max(300).optional() });

export const boqListQuerySchema = listQuerySchema.extend({
  status: z.enum(BOQ_STATUSES).optional(),
  projectId: z.uuid().optional(),
});

export const boqPoSchema = z.object({
  vendorId: z.uuid(),
  /** Positions of the lines to order; empty = every line. */
  lines: z.array(z.number().int().min(0)).default([]),
  taxPercent: z.coerce.number().min(0).max(100).default(18),
  shipping: z.coerce.number().min(0).max(1e9).optional(),
  expectedDate: z.union([z.literal(""), z.iso.date()]).transform((v) => v || null).nullable().optional(),
  notes: optionalText(1000),
});

export type CreateBoqInput = z.infer<typeof createBoqSchema>;
export type UpdateBoqInput = z.infer<typeof updateBoqSchema>;
export type BoqListQuery = z.infer<typeof boqListQuerySchema>;
export type BoqPoInput = z.infer<typeof boqPoSchema>;
