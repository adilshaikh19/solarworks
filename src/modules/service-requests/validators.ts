import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { PRIORITIES } from "../tasks/schema";
import { SERVICE_STATUSES } from "./schema";

const link = z.union([z.literal(""), z.uuid()]).transform((v) => v || null).nullable().optional();
const when = z.union([z.literal(""), z.iso.datetime({ local: true }), z.iso.date()]).transform((v) => (v ? new Date(v) : null)).nullable().optional();

export const createServiceRequestSchema = z.object({
  title: z.string().trim().min(2, "Enter a title").max(160),
  description: optionalText(2000),
  category: z.string().trim().min(1).max(60).optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(SERVICE_STATUSES).optional(),
  source: z.string().trim().min(1).max(60).optional(),
  customerId: link,
  projectId: link,
  assignedTo: link,
  scheduledAt: when,
  resolution: optionalText(2000),
});
export const updateServiceRequestSchema = createServiceRequestSchema.partial();

export const serviceListQuerySchema = listQuerySchema.extend({
  status: z.enum(SERVICE_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  projectId: z.uuid().optional(),
});
export type ServiceListQuery = z.infer<typeof serviceListQuerySchema>;
