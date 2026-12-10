"use client";

import { ClipboardList, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { StatusBadge } from "@/components/common/status-badge";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import { cn } from "@/lib/utils";
import type { PoRow } from "../../purchase-orders/components/types";
import { BoqFulfillPanel, BoqNextStepBanner, computeFulfillMaps, toDraft } from "./boq-actions";
import { BoqLinesEditor, toPayload, type DraftLine } from "./boq-lines-editor";
import type { BoqRow } from "./types";

const INPUT_CLS = "h-10 border-slate-300 bg-white text-[13px] shadow-2xs focus-visible:border-[#007aff] focus-visible:ring-[#007aff]/20 sm:h-9";
const TEXTAREA_CLS = "w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] text-slate-900 shadow-2xs focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15 disabled:bg-slate-50";

type Perms = { canUpdate: boolean; canOrder: boolean };

/** 95dvh bottom drawer to create, 1-click approve, issue stock, or raise a PO from a BOQ. */
export function BoqDialog({ projectId, boq: initialBoq, canUpdate, canOrder, onClose, onChanged }: Perms & { projectId: string; boq?: BoqRow; onClose: () => void; onChanged: () => void }) {
  const [boq, setBoq] = useState<BoqRow | undefined>(initialBoq);
  const canFulfill = !!boq && (boq.status === "approved" || boq.status === "issued");
  const materials = useResource<{ itemId: string; quantity: number }[]>(canFulfill ? `/api/projects/${projectId}/materials` : null);
  const pos = useResource<{ items: PoRow[] }>(canFulfill ? `/api/purchase-orders?projectId=${projectId}&pageSize=100` : null);

  const { issuedMap, openPoMap } = computeFulfillMaps(materials.data, pos.data?.items);
  const [title, setTitle] = useState(boq?.title ?? "");
  const [notes, setNotes] = useState(boq?.notes ?? "");
  const [selectedLines, setSelectedLines] = useState<number[]>([]);
  const [lines, setLines] = useState<DraftLine[]>(() => toDraft(boq));
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  const editable = canUpdate && (!boq || boq.status === "draft" || boq.status === "review");

  const save = useSubmit(async () => {
    if (lines.some((l) => !l.itemId)) throw new Error("Pick an item on every line");
    const json = { title: title || undefined, notes: notes || undefined, items: toPayload(lines) };
    const saved = await (boq
      ? api<BoqRow>(`/api/boq/${boq.id}`, { method: "PATCH", json })
      : api<BoqRow>("/api/boq", { method: "POST", json: { ...json, projectId } }));
    setBoq(saved);
    setDirty(false);
    setNotice({ text: boq ? "Changes saved." : "BOQ created! Click Approve BOQ above when ready to issue stock or create a PO." });
    onChanged();
  });

  const approveNow = async () => {
    if (!boq) return;
    setBusy(true);
    setNotice(null);
    try {
      if (dirty && editable) {
        if (lines.some((l) => !l.itemId)) throw new Error("Pick an item on every line");
        await api(`/api/boq/${boq.id}`, { method: "PATCH", json: { title: title || undefined, notes: notes || undefined, items: toPayload(lines) } });
        setDirty(false);
      }
      let next = boq;
      if (next.status === "draft") next = await api<BoqRow>(`/api/boq/${boq.id}/advance`, { method: "POST" });
      if (next.status === "review") next = await api<BoqRow>(`/api/boq/${boq.id}/advance`, { method: "POST" });
      setBoq(next);
      onChanged();
      setNotice({ text: "BOQ approved! You can now issue stock or create a Purchase Order below." });
    } catch (e) {
      setNotice({ text: e instanceof Error ? e.message : "Approval failed", isError: true });
    } finally {
      setBusy(false);
    }
  };

  const act = async (path: string, json?: object, done?: string) => {
    if (!boq) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await api<BoqRow>(`/api/boq/${boq.id}/${path}`, { method: "POST", json });
      if (path === "advance" || path === "revise") {
        setBoq(res);
        setTitle(res.title);
        setNotes(res.notes ?? "");
        setLines(toDraft(res));
        setSelectedLines([]);
      }
      onChanged();
      materials.refresh();
      pos.refresh();
      setNotice({ text: done ?? (path === "revise" ? `Created draft revision ${res.number}.` : "Updated.") });
    } catch (e) {
      setNotice({ text: e instanceof Error ? e.message : "Failed", isError: true });
    } finally {
      setBusy(false);
    }
  };

  const removeDraft = async () => {
    setBusy(true);
    try {
      await api(`/api/boq/${boq!.id}`, { method: "DELETE" });
      onChanged();
      onClose();
    } catch (e) {
      setNotice({ text: e instanceof Error ? e.message : "Failed to delete draft", isError: true });
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  };

  const toggleLine = (idx: number) =>
    setSelectedLines((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  const requestClose = () => (dirty ? setConfirmDiscard(true) : onClose());

  return (
    <>
      <Sheet open onOpenChange={(open) => !open && !save.pending && requestClose()}>
        <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
          <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
              <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
                <ClipboardList className="h-4 w-4 text-[#007aff]" />
                <span>{boq ? `${boq.number} · ${boq.version}` : "New BOQ"}</span>
                {boq && <StatusBadge status={boq.status} />}
              </SheetTitle>
              <div className="hidden items-center gap-1.5 sm:flex">
                <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", !boq || boq.status === "draft" || boq.status === "review" ? "bg-[#007aff]/10 text-[#007aff]" : "bg-emerald-50 text-emerald-700")}>
                  1. Draft &amp; Edit
                </span>
                <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", canFulfill ? "bg-[#007aff]/10 text-[#007aff]" : "bg-slate-100 text-slate-400")}>
                  2. Approved · Issue &amp; PO
                </span>
              </div>
            </div>
          </SheetHeader>

          <form onSubmit={save.submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-2.5 sm:p-3.5">
              <BoqNextStepBanner boq={boq} canUpdate={canUpdate} busy={busy} onApprove={() => void approveNow()} onMarkIssued={() => void act("advance", undefined, "BOQ marked as issued & locked.")} onRevise={() => void act("revise")} />
              {save.error && <FormAlert message={save.error} />}
              {notice && (
                <div className={cn("rounded-lg border px-3 py-2 text-[12.5px] font-medium", notice.isError ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800")}>
                  {notice.text}
                </div>
              )}

              <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
                  <div className="space-y-1">
                    <Label className="text-[11.5px] font-medium text-slate-600">BOQ Title</Label>
                    <Input value={title} onChange={(e) => { setTitle(e.target.value); setDirty(true); }} disabled={!editable} placeholder="e.g. 5kW Rooftop Solar Material List" className={INPUT_CLS} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11.5px] font-medium text-slate-600">Notes / Remarks</Label>
                    <textarea rows={1} value={notes} onChange={(e) => { setNotes(e.target.value); setDirty(true); }} disabled={!editable} placeholder="Roof mounting notes, cable run distance, or vendor remarks..." className={cn(TEXTAREA_CLS, "min-h-[36px] py-2")} />
                  </div>
                </div>
              </section>

              <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[13px] font-semibold text-slate-900">Materials &amp; Stock Check</h3>
                  {canFulfill && <span className="text-[11.5px] text-slate-500">Tick specific rows to issue/order, or leave unticked for uncovered items</span>}
                </div>
                <BoqLinesEditor
                  lines={lines}
                  onChange={(nextLines) => { setLines(nextLines); setDirty(true); }}
                  readOnly={!editable}
                  selectable={canFulfill}
                  selected={selectedLines}
                  onToggle={toggleLine}
                  issuedMap={canFulfill ? issuedMap : undefined}
                  openPoMap={canFulfill ? openPoMap : undefined}
                />
              </section>

              {canFulfill && (
                <BoqFulfillPanel projectId={projectId} boq={boq} selectedLines={selectedLines} canOrder={canOrder} busy={busy} issuedMap={issuedMap} openPoMap={openPoMap} onAction={act} onIssuedStock={(text) => { setNotice({ text }); materials.refresh(); onChanged(); }} onError={(text) => setNotice({ text, isError: true })} />
              )}
            </div>

            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-3">
              <div>
                {boq?.status === "draft" && canUpdate && (
                  <ERPButton variant="danger" size="sm" icon={Trash2} onClick={() => setConfirmDelete(true)}>Delete Draft</ERPButton>
                )}
              </div>
              <div className="flex items-center gap-2">
                <ERPButton variant="secondary" onClick={requestClose} disabled={save.pending || busy}>Close</ERPButton>
                {editable && <ERPButton type="submit" loading={save.pending}>{boq ? "Save Changes" : "Create BOQ"}</ERPButton>}
              </div>
            </footer>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog open={confirmDiscard} onOpenChange={setConfirmDiscard} title="Discard unsaved BOQ changes?" description="You have unsaved edits. Closing now will lose them." confirmLabel="Discard" variant="danger" onConfirm={() => { setDirty(false); onClose(); }} />
      <ConfirmDialog open={confirmDelete} onOpenChange={setConfirmDelete} title="Delete this draft BOQ?" description="This draft BOQ will be permanently removed." confirmLabel="Delete" variant="danger" loading={busy} onConfirm={removeDraft} />
    </>
  );
}
