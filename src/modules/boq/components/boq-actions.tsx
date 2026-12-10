"use client";

import { ArrowRight, CheckCircle2, Lock, PackageCheck, RotateCcw, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import type { PoRow } from "../../purchase-orders/components/types";
import { orderQuantity } from "../calc";
import { blankLine, type DraftLine } from "./boq-lines-editor";
import type { BoqRow } from "./types";

export const toDraft = (b?: BoqRow): DraftLine[] =>
  b ? b.items.map((l) => ({ itemId: l.itemId, quantity: String(l.quantity), wastagePercent: String(l.wastagePercent), plannedUnitCost: String(l.plannedUnitCost), approvedUnitCost: String(l.approvedUnitCost) })) : [blankLine()];

export function computeFulfillMaps(materials: { itemId: string; quantity: number }[] | undefined, pos: PoRow[] | undefined) {
  const issuedMap = new Map<string, number>();
  for (const m of materials ?? []) issuedMap.set(m.itemId, (issuedMap.get(m.itemId) ?? 0) + m.quantity);
  const openPoMap = new Map<string, number>();
  for (const po of pos ?? []) {
    if (po.status === "cancelled" || po.status === "received") continue;
    for (const l of po.items) {
      const rem = Math.max(0, l.quantity - (l.receivedQty ?? 0));
      if (rem > 0) openPoMap.set(l.itemId, (openPoMap.get(l.itemId) ?? 0) + rem);
    }
  }
  return { issuedMap, openPoMap };
}

type BannerProps = {
  boq?: BoqRow;
  canUpdate: boolean;
  busy: boolean;
  onApprove: () => void;
  onMarkIssued: () => void;
  onRevise: () => void;
};

/** Clean 1-line status & action bar: Draft -> Approve (1 click) -> Issue Stock / Create PO. */
export function BoqNextStepBanner({ boq, canUpdate, busy, onApprove, onMarkIssued, onRevise }: BannerProps) {
  if (!boq) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-[12.5px] text-slate-800">
        <ArrowRight className="h-4 w-4 shrink-0 text-[#007aff]" />
        <span>Add materials below and click <strong>Create BOQ</strong>.</span>
      </div>
    );
  }

  if (boq.status === "draft" || boq.status === "review") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-[12.5px] text-amber-900">
        <div className="flex items-center gap-2">
          <ArrowRight className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Edit items below, then click <strong>Approve BOQ</strong> to unlock Warehouse Stock Issue &amp; Purchase Orders.</span>
        </div>
        {canUpdate && <ERPButton size="sm" loading={busy} onClick={onApprove}>Approve BOQ</ERPButton>}
      </div>
    );
  }

  if (boq.status === "approved") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-[12.5px] text-slate-800">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span><strong>Approved:</strong> Issue available stock from warehouse or raise a Vendor PO below.</span>
        </div>
        {canUpdate && (
          <div className="flex items-center gap-2">
            <ERPButton size="sm" variant="secondary" icon={RotateCcw} loading={busy} onClick={onRevise}>New Revision</ERPButton>
            <ERPButton size="sm" variant="secondary" icon={Lock} loading={busy} onClick={onMarkIssued}>Mark Closed</ERPButton>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-[12.5px] text-emerald-900">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        <span><strong>Issued &amp; Locked:</strong> You can still create additional POs below or start a new revision.</span>
      </div>
      {canUpdate && <ERPButton size="sm" variant="secondary" icon={RotateCcw} loading={busy} onClick={onRevise}>New Revision</ERPButton>}
    </div>
  );
}

type FulfillProps = {
  projectId: string;
  boq: BoqRow;
  selectedLines: number[];
  canOrder: boolean;
  busy: boolean;
  issuedMap: Map<string, number>;
  openPoMap: Map<string, number>;
  onAction: (path: string, json?: object, done?: string) => Promise<void>;
  onIssuedStock: (msg: string) => void;
  onError: (msg: string) => void;
};

/** Side-by-side Warehouse Stock Issue + Vendor PO actions. */
export function BoqFulfillPanel({ projectId, boq, selectedLines, canOrder, busy, issuedMap, openPoMap, onAction, onIssuedStock, onError }: FulfillProps) {
  const [vendorId, setVendorId] = useState("");
  const [issuing, setIssuing] = useState(false);
  const vendors = useResource<{ items: { id: string; name: string }[] }>(canOrder ? "/api/vendors?status=active&pageSize=100" : null);
  const stock = useResource<{ items: { id: string; currentStock: number }[] }>("/api/inventory?status=active&pageSize=100");
  const stockMap = new Map((stock.data?.items ?? []).map((s) => [s.id, s.currentStock]));

  const hasSelection = selectedLines.length > 0;
  const indices = hasSelection ? selectedLines : boq.items.map((_, i) => i);
  const entries = indices.map((i) => ({ idx: i, line: boq.items[i] })).filter((e): e is { idx: number; line: NonNullable<typeof e.line> } => !!e.line);

  const toIssue = entries
    .map(({ line }) => {
      const need = orderQuantity(line);
      const rem = Math.max(0, Math.round((need - (issuedMap.get(line.itemId) ?? 0)) * 1000) / 1000);
      const avail = stockMap.get(line.itemId) ?? 0;
      return { line, qty: Math.min(rem, avail) };
    })
    .filter((x) => x.qty > 0);

  const allIssued = entries.every(({ line }) => orderQuantity(line) - (issuedMap.get(line.itemId) ?? 0) <= 0);
  const extraIssue = hasSelection && toIssue.length === 0
    ? entries.map(({ line }) => ({ line, qty: Math.min(orderQuantity(line), stockMap.get(line.itemId) ?? 0) })).filter((x) => x.qty > 0)
    : [];
  const issueBatch = toIssue.length > 0 ? toIssue : extraIssue;
  const shortIndices = entries
    .filter(({ line }) => orderQuantity(line) - (issuedMap.get(line.itemId) ?? 0) - (openPoMap.get(line.itemId) ?? 0) > 0)
    .map((e) => e.idx);

  // If the user explicitly ticked rows, always allow raising a PO for those rows; otherwise order uncovered short rows.
  const poIndices = hasSelection ? selectedLines : shortIndices;
  const canCreatePo = poIndices.length > 0;

  async function issueReadyStock() {
    if (issueBatch.length === 0) return;
    setIssuing(true);
    try {
      for (const { line, qty } of issueBatch) {
        await api(`/api/projects/${projectId}/materials`, { method: "POST", json: { itemId: line.itemId, quantity: qty } });
      }
      stock.refresh();
      onIssuedStock(`Issued stock for ${issueBatch.length} item(s) to this project.`);
    } catch (e) {
      onError(e instanceof Error ? e.message : "Failed to issue stock");
    } finally {
      setIssuing(false);
    }
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
            <PackageCheck className="h-4 w-4 text-emerald-600" />
            <span>Issue from Warehouse</span>
          </p>
          <p className="text-[11.5px] text-slate-500">
            {allIssued && extraIssue.length > 0
              ? `Project already has prior issues — click below to issue ${extraIssue.length} additional selected item(s).`
              : allIssued
                ? "Project already has enough issued stock for these items. Tick a row with stock to issue more."
                : toIssue.length === 0
                  ? "Remaining items have 0 stock in warehouse — create a Vendor PO on the right."
                  : `${toIssue.length} item(s) ready in warehouse to issue.`}
          </p>
        </div>
        <ERPButton size="sm" variant="secondary" loading={issuing} disabled={issueBatch.length === 0} onClick={() => void issueReadyStock()}>
          {toIssue.length > 0
            ? `Issue ${toIssue.length} Ready Item${toIssue.length === 1 ? "" : "s"}`
            : extraIssue.length > 0
              ? `Issue Additional (${extraIssue.length})`
              : "All Items Issued ✓"}
        </ERPButton>
      </div>

      {canOrder && (
        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
              <ShoppingCart className="h-4 w-4 text-[#007aff]" />
              <span>Create Purchase Order (PO)</span>
            </p>
            <p className="text-[11.5px] text-slate-500">
              {hasSelection
                ? `Ready to create a draft PO for ${poIndices.length} selected row(s).`
                : shortIndices.length > 0
                  ? `Creates a draft PO for ${shortIndices.length} uncovered item(s).`
                  : "All items are already issued or on an open PO. Tick rows above to raise an extra PO."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <ERPSelect className="h-9" searchable disabled={!canCreatePo} value={vendorId} onChange={setVendorId} placeholder="Select vendor..." options={(vendors.data?.items ?? []).map((v) => ({ value: v.id, label: v.name }))} />
            </div>
            <ERPButton className="h-9" loading={busy} disabled={!vendorId || !canCreatePo} onClick={() => void onAction("create-po", { vendorId, lines: poIndices }, "Draft PO created! Open Procurement & Stock tab to review.")}>
              {canCreatePo ? `Create PO (${poIndices.length})` : "Covered ✓"}
            </ERPButton>
          </div>
        </div>
      )}
    </div>
  );
}
