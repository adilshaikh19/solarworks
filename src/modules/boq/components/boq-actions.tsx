"use client";

import { ArrowRight, CheckCircle2, PackageCheck, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import { orderQuantity } from "../calc";
import type { BoqRow } from "./types";

type BannerProps = { boq?: BoqRow; canUpdate: boolean; busy: boolean; onAdvance: () => void; onRevise: () => void };

const STEPS: Record<string, { text: string; action?: string; tone: string }> = {
  draft: { text: "Step 1: Verify items & costs below, then submit this BOQ for review.", action: "Submit for Review", tone: "border-slate-200 bg-white text-slate-700" },
  review: { text: "Step 2: Review quantities and approve this BOQ to unlock stock issue & PO.", action: "Approve BOQ", tone: "border-amber-200 bg-amber-50/70 text-amber-900" },
  approved: { text: "Step 3: Issue ready items from warehouse or raise a PO for short items, then mark as Issued.", action: "Mark BOQ Issued", tone: "border-blue-200 bg-blue-50/70 text-slate-800" },
  issued: { text: "Completed! Materials for this BOQ are locked & issued.", tone: "border-emerald-200 bg-emerald-50/70 text-emerald-900" },
};

/** 1-line guided banner at top of BOQ drawer showing what to do next. */
export function BoqNextStepBanner({ boq, canUpdate, busy, onAdvance, onRevise }: BannerProps) {
  if (!boq) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-[12.5px] text-slate-800">
        <ArrowRight className="h-4 w-4 shrink-0 text-[#007aff]" />
        <span><strong>Step 1:</strong> Add solar materials below and click <strong>Create BOQ</strong>.</span>
      </div>
    );
  }
  const info = STEPS[boq.status] ?? STEPS.draft!;
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px]", info.tone)}>
      <div className="flex items-center gap-2">
        {boq.status === "issued" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <ArrowRight className="h-4 w-4 shrink-0 text-[#007aff]" />}
        <span>{info.text}</span>
      </div>
      {canUpdate && info.action && <ERPButton size="sm" loading={busy} onClick={onAdvance}>{info.action}</ERPButton>}
      {canUpdate && boq.status === "issued" && <ERPButton size="sm" variant="secondary" loading={busy} onClick={onRevise}>Make Revision</ERPButton>}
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

/** Side-by-side Warehouse Stock Issue + Vendor PO actions capped to remaining project need. */
export function BoqFulfillPanel({ projectId, boq, selectedLines, canOrder, busy, issuedMap, openPoMap, onAction, onIssuedStock, onError }: FulfillProps) {
  const [vendorId, setVendorId] = useState("");
  const [issuing, setIssuing] = useState(false);
  const vendors = useResource<{ items: { id: string; name: string }[] }>(canOrder ? "/api/vendors?status=active&pageSize=100" : null);
  const stock = useResource<{ items: { id: string; currentStock: number }[] }>("/api/inventory?status=active&pageSize=100");
  const stockMap = new Map((stock.data?.items ?? []).map((s) => [s.id, s.currentStock]));

  const indices = selectedLines.length > 0 ? selectedLines : boq.items.map((_, i) => i);
  const entries = indices.map((i) => ({ idx: i, line: boq.items[i] })).filter((e): e is { idx: number; line: NonNullable<typeof e.line> } => !!e.line);

  const toIssue = entries
    .map(({ line }) => {
      const need = orderQuantity(line);
      const rem = Math.max(0, Math.round((need - (issuedMap.get(line.itemId) ?? 0)) * 1000) / 1000);
      const avail = stockMap.get(line.itemId) ?? 0;
      return { line, qty: Math.min(rem, avail), rem };
    })
    .filter((x) => x.qty > 0);

  const allIssued = entries.every(({ line }) => orderQuantity(line) - (issuedMap.get(line.itemId) ?? 0) <= 0);
  const toOrderIndices = entries
    .filter(({ line }) => orderQuantity(line) - (issuedMap.get(line.itemId) ?? 0) - (openPoMap.get(line.itemId) ?? 0) > 0)
    .map((e) => e.idx);

  async function issueReadyStock() {
    if (toIssue.length === 0) return;
    setIssuing(true);
    try {
      for (const { line, qty } of toIssue) {
        await api(`/api/projects/${projectId}/materials`, { method: "POST", json: { itemId: line.itemId, quantity: qty } });
      }
      stock.refresh();
      onIssuedStock(`Issued remaining stock for ${toIssue.length} item(s) to this project.`);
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
            <span>Option A: Issue from Warehouse</span>
          </p>
          <p className="text-[11.5px] text-slate-500">
            {allIssued ? "All selected BOQ items are already issued." : `${toIssue.length} item(s) have remaining need & available stock.`}
          </p>
        </div>
        <ERPButton size="sm" variant="secondary" loading={issuing} disabled={toIssue.length === 0} onClick={() => void issueReadyStock()}>
          {allIssued ? "All Items Issued ✓" : `Issue ${toIssue.length} Ready Item${toIssue.length === 1 ? "" : "s"}`}
        </ERPButton>
      </div>

      {canOrder && (
        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
              <ShoppingCart className="h-4 w-4 text-[#007aff]" />
              <span>Option B: Order from Vendor (PO)</span>
            </p>
            <p className="text-[11.5px] text-slate-500">
              {toOrderIndices.length === 0 ? "All items are already issued or on an open PO." : `Creates a draft PO for ${toOrderIndices.length} uncovered item(s).`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <ERPSelect className="h-9" searchable disabled={toOrderIndices.length === 0} value={vendorId} onChange={setVendorId} placeholder="Select vendor..." options={(vendors.data?.items ?? []).map((v) => ({ value: v.id, label: v.name }))} />
            </div>
            <ERPButton
              className="h-9"
              loading={busy}
              disabled={!vendorId || toOrderIndices.length === 0}
              onClick={() => void onAction("create-po", { vendorId, lines: toOrderIndices }, "Draft PO created. Check Procurement & Stock tab.")}
            >
              {toOrderIndices.length === 0 ? "Covered ✓" : "Create PO"}
            </ERPButton>
          </div>
        </div>
      )}
    </div>
  );
}
