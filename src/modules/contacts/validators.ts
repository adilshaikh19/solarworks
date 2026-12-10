import { eq, inArray } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";

/** Parses comma-separated query values (e.g. "new,contacted") into a validated array. */
export const csvOf = <T extends z.ZodType<string, string>>(item: T) =>
  z.string()
    .trim()
    .transform((v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []))
    .pipe(z.array(item))
    .optional();

/** Drizzle equality / IN helper for multi-select query filters. */
export const inList = (col: AnyPgColumn, values?: string[]) =>
  values?.length ? (values.length === 1 ? eq(col, values[0]!) : inArray(col, values)) : undefined;

/** Optional free text: blank becomes `null` so a field can be cleared. */
export const optionalText = (max = 200) =>
  z.string().trim().max(max).transform((v) => v || null).nullable().optional();

// No `.default()` here: update schemas are `.partial()` of these and must not overwrite columns.
export const contactFields = {
  name: z.string().trim().min(2, "Enter a name").max(120),
  email: z
    .union([z.literal(""), z.email("Enter a valid email")])
    .transform((v) => v || null)
    .nullable()
    .optional(),
  phone: z.string().trim().min(6, "Enter a phone number").max(20),
  address: optionalText(300),
  city: optionalText(80),
  state: optionalText(80),
  assignedTo: z.uuid().optional(),
};

export const recordListQuerySchema = listQuerySchema.extend({
  assignedTo: csvOf(z.uuid()),
});

export const addActivitySchema = z.object({
  kind: z.enum(["note", "call", "email", "whatsapp", "meeting"]),
  body: z.string().trim().min(1, "Write something").max(2000),
});

export type AddActivityInput = z.infer<typeof addActivitySchema>;
