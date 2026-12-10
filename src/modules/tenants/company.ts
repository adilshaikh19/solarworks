import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import type { Actor } from "@/core/rbac/roles";
import { tenants } from "./schema";

const text = (max = 300) => z.string().trim().max(max).default("");

/** Who the company is on paper: printed on invoices (and, later, proposals). */
export const companySchema = z.object({
  name: text(120),
  address: text(500),
  phone: text(60),
  email: text(120),
  website: text(120),
  gstin: text(30),
  pan: text(20),
  bankName: text(),
  accountHolder: text(),
  accountNumber: text(40),
  ifsc: text(20),
  branch: text(),
  invoiceTerms: text(2000),
});

export type Company = z.infer<typeof companySchema>;

/** The saved company profile; falls back to the tenant's name until one is saved. */
export async function getCompany(tenantId: string): Promise<Company> {
  const [t] = await getDb().select({ name: tenants.name, company: tenants.company }).from(tenants).where(eq(tenants.id, tenantId));
  return companySchema.parse({ name: t?.name ?? "", ...t?.company });
}

export async function saveCompany(actor: Actor, input: Company): Promise<Company> {
  if (actor.role !== "admin") throw errors.forbidden("Only an admin can change company details");
  // Merge, so the branding keys stored next to these fields (see branding.ts) survive.
  const [t] = await getDb().select({ company: tenants.company }).from(tenants).where(eq(tenants.id, actor.tenantId));
  await getDb().update(tenants).set({ company: { ...t?.company, ...input } }).where(eq(tenants.id, actor.tenantId));
  return input;
}
