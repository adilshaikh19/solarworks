import { formatDate } from "@/lib/utils";
import type { FieldDef, RecordBase } from "../types";

export function RecordOverview({ record, fields }: { record: RecordBase; fields: FieldDef[] }) {
  const values = record as unknown as Record<string, unknown>;
  const display = (f: FieldDef) => {
    const value = String(values[f.name] ?? "");
    return f.options?.find((o) => o.value === value)?.label ?? (value || "--");
  };
  const items = [
    ...fields.map((f) => [f.label, display(f)] as const),
    ["Assigned To", record.assigneeName ?? "Unassigned"] as const,
    ["Created", formatDate(record.createdAt)] as const,
  ];

  return (
    <section className="h-fit border-slate-200 bg-white p-1">
      <h2 className="mb-3 text-[13px] font-bold text-slate-900">Overview</h2>
      <dl className="grid gap-3 sm:grid-cols-2">
        {items.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
            <dd className="break-words text-[13px] font-medium text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
