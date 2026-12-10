import { z } from "zod";
import { MASTER_CATEGORIES } from "./constants";

export const listMastersQuerySchema = z.object({
  category: z.enum(MASTER_CATEGORIES),
  parentId: z.uuid().optional(),
  includeInactive: z.enum(["true", "false"]).optional(),
});

export const createMasterSchema = z.object({
  category: z.enum(MASTER_CATEGORIES),
  name: z.string().trim().min(1, "Enter a name").max(120),
  parentId: z.uuid().nullable().optional(),
});

export const updateMasterSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(120).optional(),
  parentId: z.uuid().nullable().optional(),
  isActive: z.boolean().optional(),
});

export type ListMastersQuery = z.infer<typeof listMastersQuerySchema>;
export type CreateMasterInput = z.infer<typeof createMasterSchema>;
export type UpdateMasterInput = z.infer<typeof updateMasterSchema>;
