import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";
import { SHOWN_STATUSES } from "./constants";

const percent = z.coerce.number().min(0).max(100);

export const lineSchema = z.object({
  description: z.string().trim().min(1, "Describe the line").max(300),
  hsn: z.string().trim().max(20).optional(),
  quantity: z.coerce.number().gt(0).max(1e6),
  unitPrice: z.coerce.number().min(0).max(1e10),
  discountPercent: percent.default(0),
  taxPercent: percent.default(0),
});

export const createInvoiceSchema = z.object({
  projectId: z.uuid(),
  type: z.string().trim().min(1).max(60).default("deposit"),
  taxMode: z.enum(["cgst_sgst", "igst"]).default("cgst_sgst"),
  issueDate: z.iso.date().optional(),
  dueDate: z.iso.date().optional(),
  items: z.array(lineSchema).min(1, "Add at least one line").max(100),
  notes: z.string().trim().max(2000).optional(),
});

export const updateInvoiceSchema = createInvoiceSchema.omit({ projectId: true }).partial();

export const paymentSchema = z.object({
  amount: z.coerce.number().gt(0, "Enter an amount").max(1e11),
  paymentDate: z.iso.date().optional(),
  method: z.string().trim().min(1).max(60).default("bank_transfer"),
  reference: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const invoicesListQuerySchema = listQuerySchema.extend({
  status: z.enum(SHOWN_STATUSES).optional(),
  type: z.string().trim().optional(),
  projectId: z.uuid().optional(),
  customerId: z.uuid().optional(),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type InvoicesListQuery = z.infer<typeof invoicesListQuerySchema>;
