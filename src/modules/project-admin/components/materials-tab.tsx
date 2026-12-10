"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { formatCurrency, formatDate } from "@/lib/utils";

type Row = { id: string; name: string; sku: string; unit: string; quantity: number; unitCost: number; createdAt: string };
type Stock = { id: string; name: string; sku: string; unit: string; currentStock: number; costPrice: number };
const COLUMNS: Column<Row>[] = [
  { key: "item", header: "Item", render: (r) => `${r.name} (${r.sku})` },
  { key: "qty", header: "Qty", align: "right", render: (r) => `${r.quantity} ${r.unit}` },
  { key: "cost", header: "Unit Cost", align: "right", render: (r) => formatCurrency(r.unitCost) },
  { key: "total", header: "Total", align: "right", render: (r) => formatCurrency(r.quantity * r.unitCost) },
  { key: "date", header: "Issued", render: (r) => formatDate(r.createdAt) },
];
const INPUT = "h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-[13px] focus:border-[#007aff] focus:outline-none";

/** Stock issued to a project from the warehouse. */
export function MaterialsTab({ projectId, canIssue }: { projectId: string; canIssue: boolean }) {
  const used = useResource<Row[]>(`/api/projects/${projectId}/materials`);
  const stock = useResource<{ items: Stock[] }>(canIssue ? "/api/inventory?status=active&pageSize=100" : null);
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = used.data ?? [];
  const item = stock.data?.items.find((s) => s.id === itemId);
  const totalCost = rows.reduce((s, r) => s + r.quantity * r.unitCost, 0);

  async function issue() {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/projects/${projectId}/materials`, { method: "POST", json: { itemId, quantity: Number(quantity) } });
      setItemId("");
      setQuantity("");
      used.refresh();
      stock.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-slate-500">
        <span className="text-[14px] font-semibold text-slate-900">Issued Materials</span>
        <span>· {rows.length} {rows.length === 1 ? "issue" : "issues"}</span>
        <span>· {new Set(rows.map((r) => r.sku)).size} items</span>
        {totalCost > 0 && <span>· Total <strong className="font-semibold text-slate-800">{formatCurrency(totalCost)}</strong></span>}
      </div>
      {canIssue && (
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
          <FormAlert message={error} />
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="min-w-[240px] flex-1"><ERPSelect className="h-9" searchable value={itemId} onChange={setItemId} placeholder="Item to issue from stock..." options={(stock.data?.items ?? []).map((s) => ({ value: s.id, label: `${s.name} (${s.sku}) — ${s.currentStock} ${s.unit}` }))} /></div>
            <div className="w-28"><input type="number" min="0" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={item ? `Qty (${item.unit})` : "Qty"} className={INPUT} /></div>
            <ERPButton className="h-9" icon={Plus} loading={busy} disabled={!itemId || !(Number(quantity) > 0)} onClick={() => void issue()}>Issue Stock</ERPButton>
          </div>
        </div>
      )}
      <DataTable selectable={false} loading={used.loading && !used.data} columns={COLUMNS} data={rows} />
    </div>
  );
}
