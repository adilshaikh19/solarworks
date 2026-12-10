import { z } from "zod";
import { contactFields, csvOf, optionalText, recordListQuerySchema } from "../contacts/validators";
import { LEAD_PRIORITIES, LEAD_STATUSES } from "./constants";

const boolInput = z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v === "" ? null : v), z.boolean().nullable().optional());
const dateInput = z.union([z.literal(""), z.string().trim()]).transform((v) => (v ? new Date(v) : null)).nullable().optional();

export const createLeadSchema = z.object({
  ...contactFields,
  systemSize: optionalText(30),
  estimatedValue: z.coerce.number().min(0).max(1e11).optional(),
  propertyType: optionalText(80),
  gridType: optionalText(80),
  monthlyBill: z.coerce.number().min(0).max(1e9).nullable().optional(),
  sanctionedLoad: optionalText(40),
  roofType: optionalText(80),
  subsidyRequired: boolInput,
  discom: optionalText(80),
  consumerNumber: optionalText(60),
  nextFollowUpAt: dateInput,
  notes: optionalText(2000),
  status: z.enum(LEAD_STATUSES).optional(),
  priority: z.enum(LEAD_PRIORITIES).optional(),
  source: z.string().trim().min(1).max(80).optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export const leadsListQuerySchema = recordListQuerySchema.extend({
  status: csvOf(z.enum(LEAD_STATUSES)),
  priority: csvOf(z.enum(LEAD_PRIORITIES)),
  source: csvOf(z.string().trim().min(1).max(80)),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type LeadsListQuery = z.infer<typeof leadsListQuerySchema>;
