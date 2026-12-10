import { and, count, desc, eq, gte, ne, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { customers } from "../customers/schema";
import { installations } from "../installations/schema";
import { leads } from "../leads/schema";
import { projects } from "../projects/schema";
import { proposals } from "../proposals/schema";
import { tasks } from "../tasks/schema";
import { users } from "../users/schema";
import type { ProjectsReport, SalesReport } from "./types";

const db = () => getDb();
const num = (v: unknown) => Number(v ?? 0);
const dateFilter = (col: Parameters<typeof gte>[0], since: Date | null): SQL | undefined => (since ? gte(col, since) : undefined);

export async function querySalesReport(tenantId: string, since: Date | null): Promise<SalesReport> {
  const leadWhere = and(eq(leads.tenantId, tenantId), ne(leads.status, "archived"), dateFilter(leads.createdAt, since));
  const propWhere = and(eq(proposals.tenantId, tenantId), dateFilter(proposals.createdAt, since));

  const [byStatus, bySource, byOwner, propRows] = await Promise.all([
    db().select({ status: leads.status, n: count(), value: sql<number>`coalesce(sum(${leads.estimatedValue}), 0)::float8` }).from(leads).where(leadWhere).groupBy(leads.status),
    db().select({ source: leads.source, n: count(), value: sql<number>`coalesce(sum(${leads.estimatedValue}), 0)::float8` }).from(leads).where(leadWhere).groupBy(leads.source),
    db().select({
      name: sql<string>`coalesce(${users.name}, 'Unassigned')`,
      total: count(),
      converted: sql<number>`count(*) filter (where ${leads.isConverted} = true or ${leads.status} = 'won')::int`,
      value: sql<number>`coalesce(sum(${leads.estimatedValue}), 0)::float8`,
    }).from(leads).leftJoin(users, eq(users.id, leads.assignedTo)).where(leadWhere).groupBy(users.name).orderBy(desc(count())).limit(12),
    db().select({ status: proposals.status, n: count(), value: sql<number>`coalesce(sum(${proposals.grandTotal}), 0)::float8` }).from(proposals).where(propWhere).groupBy(proposals.status),
  ]);

  const [convRow] = await db().select({
    total: count(),
    converted: sql<number>`count(*) filter (where ${leads.isConverted} = true or ${leads.status} = 'won')::int`,
  }).from(leads).where(leadWhere);

  const totalLeads = convRow?.total ?? 0;
  const convertedLeads = convRow?.converted ?? 0;
  const pipelineValue = byStatus.filter((r) => r.status !== "won" && r.status !== "lost").reduce((s, r) => s + num(r.value), 0);
  const wonValue = byStatus.filter((r) => r.status === "won").reduce((s, r) => s + num(r.value), 0);
  const proposalsTotal = propRows.reduce((s, r) => s + r.n, 0);
  const proposalsAccepted = propRows.filter((r) => r.status === "accepted").reduce((s, r) => s + r.n, 0);
  const proposalValue = propRows.reduce((s, r) => s + num(r.value), 0);

  return {
    totalLeads,
    convertedLeads,
    conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
    pipelineValue,
    wonValue,
    proposalsTotal,
    proposalsAccepted,
    proposalValue,
    leadsByStatus: byStatus.map((r) => ({ label: r.status, count: r.n, value: num(r.value) })),
    leadsBySource: bySource.map((r) => ({ label: r.source || "Direct", count: r.n, value: num(r.value) })).sort((a, b) => b.count - a.count),
    proposalsByStatus: propRows.map((r) => ({ label: r.status, count: r.n, value: num(r.value) })),
    byOwner: byOwner.map((r) => ({ name: r.name, total: r.total, converted: r.converted, value: num(r.value) })),
  };
}

export async function queryProjectsReport(tenantId: string, since: Date | null): Promise<ProjectsReport> {
  const projWhere = and(eq(projects.tenantId, tenantId), ne(projects.status, "archived"), dateFilter(projects.createdAt, since));
  const instWhere = and(eq(installations.tenantId, tenantId), dateFilter(installations.createdAt, since));
  const taskWhere = and(eq(tasks.tenantId, tenantId), dateFilter(tasks.createdAt, since));

  const [projByStatus, instByStatus, taskByStatus, recentRows, [kwRow], [overdueTasks]] = await Promise.all([
    db().select({ status: projects.status, n: count(), value: sql<number>`coalesce(sum(${projects.contractValue}), 0)::float8` }).from(projects).where(projWhere).groupBy(projects.status),
    db().select({ status: installations.status, n: count() }).from(installations).where(instWhere).groupBy(installations.status),
    db().select({ status: tasks.status, n: count() }).from(tasks).where(taskWhere).groupBy(tasks.status),
    db().select({
      id: projects.id,
      name: projects.name,
      customer: sql<string>`coalesce(${customers.name}, '—')`,
      status: projects.status,
      systemSize: projects.systemSize,
      contractValue: projects.contractValue,
    }).from(projects).leftJoin(customers, eq(customers.id, projects.customerId)).where(projWhere).orderBy(desc(projects.createdAt)).limit(10),
    db().select({
      kw: sql<number>`coalesce(sum(nullif(regexp_replace(coalesce(${projects.systemSize}, ''), '[^0-9.]', '', 'g'), '')::float8), 0)::float8`,
    }).from(projects).where(projWhere),
    db().select({ n: count() }).from(tasks).where(and(taskWhere, sql`${tasks.dueDate} < current_date and ${tasks.status} not in ('done', 'cancelled')`)),
  ]);

  const totalProjects = projByStatus.reduce((s, r) => s + r.n, 0);
  const completedProjects = projByStatus.filter((r) => r.status === "completed").reduce((s, r) => s + r.n, 0);
  const activeProjects = projByStatus.filter((r) => r.status !== "completed" && r.status !== "on_hold").reduce((s, r) => s + r.n, 0);
  const contractValue = projByStatus.reduce((s, r) => s + num(r.value), 0);
  const installationsTotal = instByStatus.reduce((s, r) => s + r.n, 0);
  const installationsDone = instByStatus.filter((r) => r.status === "completed").reduce((s, r) => s + r.n, 0);
  const tasksOpen = taskByStatus.filter((r) => r.status === "todo" || r.status === "in_progress" || r.status === "blocked").reduce((s, r) => s + r.n, 0);

  return {
    totalProjects,
    activeProjects,
    completedProjects,
    contractValue,
    totalKw: Math.round(num(kwRow?.kw) * 10) / 10,
    installationsTotal,
    installationsDone,
    tasksOpen,
    tasksOverdue: overdueTasks?.n ?? 0,
    projectsByStatus: projByStatus.map((r) => ({ label: r.status, count: r.n, value: num(r.value) })),
    installationsByStatus: instByStatus.map((r) => ({ label: r.status, count: r.n })),
    tasksByStatus: taskByStatus.map((r) => ({ label: r.status, count: r.n })),
    recentProjects: recentRows.map((r) => ({ ...r, contractValue: num(r.contractValue) })),
  };
}
