import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { INSTALLATION_STATUSES, READINESS_KEYS } from "./schema";

const date = z.union([z.literal(""), z.iso.date()]).transform((v) => v || null).nullable().optional();
const link = z.union([z.literal(""), z.uuid()]).transform((v) => v || null).nullable().optional();

export const createInstallationSchema = z.object({
  projectId: z.uuid(),
  title: z.string().trim().min(2).max(160).optional(),
  status: z.enum(INSTALLATION_STATUSES).optional(),
  plannedStart: date,
  plannedEnd: date,
  assignedTo: link,
  readiness: z.object(Object.fromEntries(READINESS_KEYS.map((k) => [k, z.boolean()]))).partial().optional(),
  checklist: z.array(z.object({ label: z.string().trim().min(1).max(160), done: z.boolean() })).max(50).optional(),
  notes: optionalText(2000),
});
export const updateInstallationSchema = createInstallationSchema.omit({ projectId: true }).partial();

export const installationsListQuerySchema = listQuerySchema.extend({
  status: z.enum(INSTALLATION_STATUSES).optional(),
  projectId: z.uuid().optional(),
});
export type InstallationsListQuery = z.infer<typeof installationsListQuerySchema>;
