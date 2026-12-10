import { and, desc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { listQuerySchema, toPage } from "@/core/crud/pagination";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { customers } from "../customers/schema";
import { projects } from "../projects/schema";
import { projectAdmin } from "./schema";
import { CHECKLIST, type Subsidy } from "./validators";

export const subsidyListQuerySchema = listQuerySchema.extend({
  status: z.string().trim().optional(),
  scope: z.enum(["applicable", "all"]).default("applicable"),
});

export type SubsidyTrackerRow = {
  projectId: string;
  projectName: string;
  systemSize: string | null;
  customerId: string;
  customerName: string;
  city: string | null;
  state: string | null;
  applicable: boolean;
  scheme: string;
  applicationId: string;
  status: string;
  expectedAmount: number;
  receivedAmount: number;
  receivedDate: string;
  checklistDone: number;
  checklistTotal: number;
};

/** Company-wide subsidy tracker across all non-archived projects. */
export async function listSubsidies(actor: Actor, q: z.infer<typeof subsidyListQuerySchema>) {
  assertCan(actor, "projects", "read");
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
      state: customers.state,
      subsidy: projectAdmin.subsidy,
    })
    .from(projects)
    .innerJoin(customers, eq(customers.id, projects.customerId))
    .leftJoin(projectAdmin, eq(projectAdmin.projectId, projects.id))
    .where(and(eq(projects.tenantId, actor.tenantId), ne(projects.status, "archived"), seesAll ? undefined : eq(projects.assignedTo, actor.userId)))
    .orderBy(desc(projects.updatedAt));

  const mapped: SubsidyTrackerRow[] = rows.map((r) => {
    const sub = (r.subsidy ?? {}) as Partial<Subsidy>;
    const checklist = (sub.checklist ?? {}) as Record<string, boolean>;
    return {
      projectId: r.projectId,
      projectName: r.projectName,
      systemSize: r.systemSize,
      customerId: r.customerId,
      customerName: r.customerName,
      city: r.city,
      state: r.state,
      applicable: Boolean(sub.applicable),
      scheme: sub.scheme ?? "",
      applicationId: sub.applicationId ?? "",
      status: sub.status ?? "Not Applied",
      expectedAmount: Number(sub.expectedAmount ?? 0),
      receivedAmount: Number(sub.receivedAmount ?? 0),
      receivedDate: sub.receivedDate ?? "",
      checklistDone: CHECKLIST.filter(([k]) => Boolean(checklist[k])).length,
      checklistTotal: CHECKLIST.length,
    };
  });

  const eligible = mapped.filter((m) => m.applicable);
  const summary = {
    eligibleCount: eligible.length,
    pendingCount: eligible.filter((m) => m.status !== "Received" && m.status !== "Rejected").length,
    expectedTotal: eligible.reduce((s, m) => s + m.expectedAmount, 0),
    receivedTotal: eligible.reduce((s, m) => s + m.receivedAmount, 0),
  };

  const term = (q.search ?? "").trim().toLowerCase();
  const statuses = q.status ? q.status.split(",").filter(Boolean) : [];
  const filtered = mapped.filter((m) => {
    if (q.scope === "applicable" && !m.applicable) return false;
    if (statuses.length > 0 && !statuses.includes(m.status)) return false;
    if (!term) return true;
    return [m.projectName, m.customerName, m.applicationId, m.scheme, m.city ?? ""].some((v) => v.toLowerCase().includes(term));
  });

  const start = (q.page - 1) * q.pageSize;
  return { ...toPage(filtered.slice(start, start + q.pageSize), filtered.length, q), summary };
}
