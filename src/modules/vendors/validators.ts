import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { optionalText } from "../contacts/validators";
import { VENDOR_STATUSES } from "./schema";

const days = z.coerce.number().int().min(0).max(3650);

// No `.default()`: the update schema is `.partial()` of this one.
export const createVendorSchema = z.object({
  name: z.string().trim().min(2, "Enter a vendor name").max(120),
  contactPerson: optionalText(120),
  email: z.union([z.literal(""), z.email("Enter a valid email")]).transform((v) => v || null).nullable().optional(),
  phone: optionalText(30),
  address: optionalText(300),
  city: optionalText(80),
  state: optionalText(80),
  gstNumber: optionalText(30),
  paymentTermsDays: days.optional(),
  leadTimeDays: days.optional(),
  rating: z.coerce.number().int().min(0).max(5).optional(),
  status: z.enum(VENDOR_STATUSES).optional(),
  categories: optionalText(200),
  notes: optionalText(1000),
});
export const updateVendorSchema = createVendorSchema.partial();
export const vendorsListQuerySchema = listQuerySchema.extend({ status: z.enum(VENDOR_STATUSES).optional() });
export type VendorsListQuery = z.infer<typeof vendorsListQuerySchema>;
