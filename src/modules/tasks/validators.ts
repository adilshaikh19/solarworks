import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { PRIORITIES, TASK_STATUSES } from "./schema";

const date = z.union([z.literal(""), z.iso.date()]).transform((v) => v || null).nullable().optional();
const link = z.union([z.literal(""), z.uuid()]).transform((v) => v || null).nullable().optional();

// No `.default()`: the update schema is `.partial()` of this one.
export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Enter a title").max(180),
  description: optionalText(2000),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  projectId: link,
  assignedTo: link,
  dueDate: date,
});
export const updateTaskSchema = createTaskSchema.partial();

export const tasksListQuerySchema = listQuerySchema.extend({
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  projectId: z.uuid().optional(),
  assignedTo: z.uuid().optional(),
});
export type TasksListQuery = z.infer<typeof tasksListQuerySchema>;
