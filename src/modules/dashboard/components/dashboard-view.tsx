"use client";

import {
  AlertCircle, CheckCircle2, CheckSquare, IndianRupee,
  Package, TrendingUp, Users,
} from "lucide-react";
import Link from "next/link";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { PageLoader } from "@/components/common/page-loader";
import { StatusBadge } from "@/components/common/status-badge";
import { useResource } from "@/lib/use-resource";
import { formatCurrency, formatDate } from "@/lib/utils";
import { priorityCell } from "../../ops/columns";
import { DonutRing, RevenueChart } from "./dashboard-charts";
import type { DashboardData } from "./types";

const compact = (n: number) => `₹${new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n)}`;
const monthLabel = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleString("en-IN", { month: "short", timeZone: "UTC" });

/** Modern Solar EPC executive dashboard using shared KpiStrip + SVG charts. */
export function DashboardView({ name }: { name: string }) {
  const { data: d, error } = useResource<DashboardData>("/api/dashboard");

  const kpis: KpiItem[] = d
    ? ([
        d.projects && { label: "Active Projects", value: d.projects.active, hint: `${d.projects.recent.length} in progress`, href: "/dashboard/projects", icon: TrendingUp, tone: "teal" },
        d.money && { label: "Total Collected", value: formatCurrency(d.money.collected), hint: `of ${formatCurrency(d.money.invoiced)} billed`, href: "/dashboard/finance", icon: CheckCircle2, tone: "green" },
        d.money && { label: "Outstanding", value: formatCurrency(d.money.outstanding), hint: d.money.overdueCount ? `${d.money.overdueCount} overdue (${formatCurrency(d.money.overdueAmount)})` : "No overdue invoices", href: "/dashboard/invoices", icon: AlertCircle, tone: "amber" },
        d.leads && { label: "Open Leads", value: d.leads.open, hint: `${d.leads.newThisMonth} new · ${compact(d.leads.pipelineValue)} pipeline`, href: "/dashboard/leads", icon: Users, tone: "violet" },
      ] as (KpiItem | undefined)[]).filter((x): x is KpiItem => !!x)
    : [];

  return (
    <div className="-m-4 min-h-full space-y-4 bg-[#f8fafc] p-3 sm:p-4 lg:-m-6">
      {!d && <PageLoader variant="dashboard" error={error} className="p-0 sm:p-0" />}
      {d && (
        <>
          <KpiStrip items={kpis} />

          <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
            {d.money && (
              <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-teal-600" />
                    <h2 className="text-[14px] font-semibold text-slate-900">Collections</h2>
                  </div>
                  <span className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600">Last 6 Months</span>
                </div>
                <RevenueChart data={d.money.collectedByMonth.map((m) => ({ label: monthLabel(m.month), value: m.total }))} format={compact} />
              </section>
            )}

            {d.leads && (
              <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold text-slate-900">Lead Pipeline</h2>
                  <Link href="/dashboard/leads" className="text-[11.5px] font-medium text-[#007aff] hover:underline">View all</Link>
                </div>
                {d.leads.byStatus.length === 0 ? (
                  <p className="py-12 text-center text-[12px] text-slate-400">No open leads yet, {name}.</p>
                ) : (
                  <DonutRing
                    slices={d.leads.byStatus.map((s) => ({ label: s.status.replace("-", " "), value: s.count }))}
                    centerValue={d.leads.open}
                    centerLabel="Open Leads"
                  />
                )}
              </section>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
            {d.projects && (
              <section className="flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <h2 className="text-[14px] font-semibold text-slate-900">Active Projects</h2>
                  <Link href="/dashboard/projects" className="text-[11.5px] font-medium text-[#007aff] hover:underline">See all</Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[460px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Project</th>
                        <th className="px-3 py-2.5">Capacity</th>
                        <th className="px-3 py-2.5 text-right">Value</th>
                        <th className="px-4 py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[12.5px]">
                      {d.projects.recent.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-2.5 font-medium text-slate-900">
                            <Link href={`/dashboard/projects/${p.id}`} className="hover:text-[#007aff]">{p.name}</Link>
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">{p.systemSize || "—"}</td>
                          <td className="px-3 py-2.5 text-right font-medium tabular-nums text-slate-800">{formatCurrency(p.contractValue)}</td>
                          <td className="px-4 py-2.5 text-right"><StatusBadge status={p.status} /></td>
                        </tr>
                      ))}
                      {d.projects.recent.length === 0 && (
                        <tr><td colSpan={4} className="px-4 py-8 text-center text-[12px] text-slate-400">No active projects.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold text-slate-900">Tasks &amp; Alerts</h2>
                  <CheckSquare className="h-4 w-4 text-slate-400" />
                </div>
                <div className="divide-y divide-slate-100 text-[12.5px]">
                  {(d.tasks?.upcoming ?? []).slice(0, 4).map((t) => (
                    <Link key={t.id} href="/dashboard/tasks" className="flex items-center justify-between gap-2 py-2.5 hover:bg-slate-50/60">
                      <span className="truncate font-medium text-slate-800">{t.title}</span>
                      <span className="flex shrink-0 items-center gap-2 text-[11px] text-slate-500">
                        {priorityCell(t.priority)}
                        <span>{t.dueDate ? formatDate(t.dueDate) : "—"}</span>
                      </span>
                    </Link>
                  ))}
                  {(d.stock?.lowItems ?? []).slice(0, 2).map((i) => (
                    <Link key={i.id} href="/dashboard/inventory" className="flex items-center justify-between gap-2 py-2.5 hover:bg-slate-50/60">
                      <span className="flex items-center gap-1.5 truncate text-slate-700"><Package className="h-3.5 w-3.5 shrink-0 text-rose-500" />{i.name}</span>
                      <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-rose-600">{i.stock}/{i.reorder} {i.unit}</span>
                    </Link>
                  ))}
                  {(d.tasks?.upcoming.length ?? 0) === 0 && (d.stock?.lowItems.length ?? 0) === 0 && (
                    <p className="py-8 text-center text-[12px] text-slate-400">All caught up — no pending tasks or alerts.</p>
                  )}
                </div>
              </div>
              <Link href="/dashboard/tasks" className="mt-3 block w-full rounded-lg border border-slate-200 bg-slate-50 py-2 text-center text-[12px] font-semibold text-teal-700 transition-colors hover:bg-slate-100">
                See more
              </Link>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
