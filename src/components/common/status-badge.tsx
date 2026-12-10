import { cn } from "@/lib/utils";

const GROUPS: { style: string; statuses: string[] }[] = [
  {
    style: "bg-[#fff4e5] text-[#b25e00] border-[#ffe2b8]",
    statuses: [
      "in process", "contacted", "in-progress", "in_progress", "processing",
      "partially_paid", "partially paid", "partially_received", "partially received", "paused",
    ],
  },
  {
    style: "bg-violet-50 text-violet-700 border-violet-200",
    statuses: ["site-visit", "site visit", "proposal", "review", "issued", "scheduled"],
  },
  {
    style: "bg-amber-50 text-amber-700 border-amber-200",
    statuses: ["negotiation", "pending", "on_hold", "on hold"],
  },
  {
    style: "bg-emerald-50 text-emerald-700 border-emerald-200",
    statuses: ["won", "closed", "completed", "active", "approved", "paid", "received"],
  },
  {
    style: "bg-[#eaf4ff] text-[#0066cc] border-[#cce4ff]",
    statuses: ["draft", "new", "open"],
  },
  {
    style: "bg-[#fef0f0] text-[#cf3c3c] border-[#fcd7d7]",
    statuses: ["lost", "not started", "cancelled", "rejected", "overdue", "void", "disabled"],
  },
];

const FALLBACK = "bg-slate-100 text-slate-700 border-slate-200";

/** Colored pill for any status string (lead, invoice, task, user...). */
export function StatusBadge({ status = "", className }: { status?: string; className?: string }) {
  const key = status.toLowerCase();
  const style = GROUPS.find((g) => g.statuses.includes(key))?.style ?? FALLBACK;

  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize", style, className)}>
      {status.replaceAll("_", " ") || "Unknown"}
    </span>
  );
}
