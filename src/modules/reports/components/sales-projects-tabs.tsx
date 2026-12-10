"use client";

import { CheckCircle2, ClipboardList, FileCheck2, Flame, FolderKanban, IndianRupee, TrendingUp, Users, Zap } from "lucide-react";
import Link from "next/link";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { StatusBadge } from "@/components/common/status-badge";
import { formatCurrency } from "@/lib/utils";
import type { ProjectsReport, SalesReport } from "../types";
import { BarBreakdown, ReportCard, ReportTable } from "./report-widgets";

export function SalesReportTab({ data }: { data: SalesReport }) {
  const kpis: KpiItem[] = [
    { label: "Total Leads", value: data.totalLeads, hint: `${data.convertedLeads} converted`, icon: Users, tone: "teal" },
    { label: "Conversion Rate", value: `${data.conversionRate}%`, hint: "Won / converted leads", icon: TrendingUp, tone: "green" },
    { label: "Open Pipeline", value: formatCurrency(data.pipelineValue), hint: `Won ${formatCurrency(data.wonValue)}`, icon: IndianRupee, tone: "violet" },
    { label: "Proposals", value: data.proposalsTotal, hint: `${data.proposalsAccepted} accepted · ${formatCurrency(data.proposalValue)}`, icon: FileCheck2, tone: "blue" },
  ];

  return (
    <div className="space-y-4">
      <KpiStrip items={kpis} />
      <div className="grid gap-4 lg:grid-cols-3">
        <ReportCard title="Leads by Stage" subtitle="Count & estimated value">
          <BarBreakdown rows={data.leadsByStatus} tone="teal" showValue />
        </ReportCard>
        <ReportCard title="Leads by Source" subtitle="Acquisition channels">
          <BarBreakdown rows={data.leadsBySource} tone="blue" showValue />
        </ReportCard>
        <ReportCard title="Proposals by Status" subtitle="Quote pipeline breakdown">
          <BarBreakdown rows={data.proposalsByStatus} tone="violet" showValue />
        </ReportCard>
      </div>
      <ReportCard title="Sales Team Performance" subtitle="Lead volume, conversions & pipeline value per owner">
        <ReportTable
          headers={[
            { label: "Owner" },
            { label: "Leads", align: "right" },
            { label: "Converted", align: "right" },
            { label: "Conv. %", align: "right" },
            { label: "Pipeline Value", align: "right" },
          ]}
          rows={data.byOwner.map((o) => [
            <span key="n" className="font-medium text-slate-900">{o.name}</span>,
            o.total,
            <span key="c" className="font-semibold text-emerald-600">{o.converted}</span>,
            `${o.total > 0 ? Math.round((o.converted / o.total) * 100) : 0}%`,
            <span key="v" className="font-semibold text-slate-900">{formatCurrency(o.value)}</span>,
          ])}
        />
      </ReportCard>
    </div>
  );
}

export function ProjectsReportTab({ data }: { data: ProjectsReport }) {
  const kpis: KpiItem[] = [
    { label: "Total Projects", value: data.totalProjects, hint: `${data.activeProjects} active · ${data.completedProjects} done`, icon: FolderKanban, tone: "teal" },
    { label: "Contract Value", value: formatCurrency(data.contractValue), hint: `${data.totalKw} kW total capacity`, icon: Zap, tone: "green" },
    { label: "Installations", value: `${data.installationsDone}/${data.installationsTotal}`, hint: "Completed work orders", icon: CheckCircle2, tone: "blue" },
    { label: "Open Tasks", value: data.tasksOpen, hint: `${data.tasksOverdue} overdue`, icon: data.tasksOverdue > 0 ? Flame : ClipboardList, tone: data.tasksOverdue > 0 ? "rose" : "slate" },
  ];

  return (
    <div className="space-y-4">
      <KpiStrip items={kpis} />
      <div className="grid gap-4 lg:grid-cols-3">
        <ReportCard title="Projects by Stage" subtitle="Active EPC pipeline">
          <BarBreakdown rows={data.projectsByStatus} tone="teal" showValue />
        </ReportCard>
        <ReportCard title="Installations by Status" subtitle="Site work order progress">
          <BarBreakdown rows={data.installationsByStatus} tone="blue" />
        </ReportCard>
        <ReportCard title="Tasks by Status" subtitle="Execution workload">
          <BarBreakdown rows={data.tasksByStatus} tone="amber" />
        </ReportCard>
      </div>
      <ReportCard title="Recent Projects" subtitle="Latest projects in selected period">
        <ReportTable
          headers={[
            { label: "Project" },
            { label: "Customer" },
            { label: "Size" },
            { label: "Status" },
            { label: "Contract Value", align: "right" },
          ]}
          rows={data.recentProjects.map((p) => [
            <Link key="n" href={`/dashboard/projects/${p.id}`} className="font-semibold text-[#007aff] hover:underline">{p.name}</Link>,
            p.customer,
            p.systemSize || "—",
            <StatusBadge key="s" status={p.status} />,
            <span key="v" className="font-semibold text-slate-900">{formatCurrency(p.contractValue)}</span>,
          ])}
        />
      </ReportCard>
    </div>
  );
}
