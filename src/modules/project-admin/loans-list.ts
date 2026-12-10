import { and, desc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { listQuerySchema, toPage } from "@/core/crud/pagination";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { customers } from "../customers/schema";
import { projects } from "../projects/schema";
import { projectAdmin } from "./schema";
import type { Loan } from "./validators";

export const loansListQuerySchema = listQuerySchema.extend({
  status: z.string().trim().optional(),
  scope: z.enum(["required", "all"]).default("required"),
});

export type LoanTrackerRow = {
  projectId: string;
  projectName: string;
  systemSize: string | null;
  customerId: string;
  customerName: string;
  city: string | null;
  required: boolean;
  financier: string;
  amount: number;
  interestRate: number;
  tenureMonths: number;
  status: string;
  estimatedEmi: number;
};

const monthlyEmi = (amount: number, annualPct: number, months: number) => {
  if (!amount || !months) return 0;
  const r = annualPct / 1200;
  return Math.round(r === 0 ? amount / months : (amount * r * (1 + r) ** months) / ((1 + r) ** months - 1));
};

/** Company-wide solar loans & financing tracker across all non-archived projects. */
export async function listLoans(actor: Actor, q: z.infer<typeof loansListQuerySchema>) {
  assertCan(actor, "payments", "read");
  const db = getDb();
  const seesAll = actor.role !== "sales_executive" && actor.role !== "customer";
  const rows = await db
    .select({
      projectId: projects.id,
      projectName: projects.name,
      systemSize: projects.systemSize,
      customerId: customers.id,
      customerName: customers.name,
      city: customers.city,
      loan: projectAdmin.loan,
    })
    .from(projects)
    .innerJoin(customers, eq(customers.id, projects.customerId))
    .leftJoin(projectAdmin, eq(projectAdmin.projectId, projects.id))
    .where(and(eq(projects.tenantId, actor.tenantId), ne(projects.status, "archived"), seesAll ? undefined : eq(projects.assignedTo, actor.userId)))
    .orderBy(desc(projects.updatedAt));

  const mapped: LoanTrackerRow[] = rows.map((r) => {
    const loan = (r.loan ?? {}) as Partial<Loan>;
    const amt = Number(loan.amount ?? 0);
    const rate = Number(loan.interestRate ?? 0);
    const tenure = Number(loan.tenureMonths ?? 0);
    return {
      projectId: r.projectId,
      projectName: r.projectName,
      systemSize: r.systemSize,
      customerId: r.customerId,
      customerName: r.customerName,
      city: r.city,
      required: Boolean(loan.required),
      financier: loan.financier ?? "",
      amount: amt,
      interestRate: rate,
      tenureMonths: tenure,
      status: loan.status ?? "pending",
      estimatedEmi: monthlyEmi(amt, rate, tenure),
    };
  });

  const active = mapped.filter((m) => m.required);
  const summary = {
    loanCount: active.length,
    pendingCount: active.filter((m) => m.status === "pending" || m.status === "approved").length,
    totalAmount: active.reduce((s, m) => s + m.amount, 0),
    disbursedTotal: active.filter((m) => m.status === "disbursed").reduce((s, m) => s + m.amount, 0),
  };

  const term = (q.search ?? "").trim().toLowerCase();
  const statuses = q.status ? q.status.split(",").filter(Boolean) : [];
  const filtered = mapped.filter((m) => {
    if (q.scope === "required" && !m.required) return false;
    if (statuses.length > 0 && !statuses.includes(m.status)) return false;
    if (!term) return true;
    return [m.projectName, m.customerName, m.financier, m.city ?? ""].some((v) => v.toLowerCase().includes(term));
  });

  const start = (q.page - 1) * q.pageSize;
  return { ...toPage(filtered.slice(start, start + q.pageSize), filtered.length, q), summary };
}
