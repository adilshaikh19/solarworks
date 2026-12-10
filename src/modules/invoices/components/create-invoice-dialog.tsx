"use client";

import { ReceiptText } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { MasterSelect } from "@/components/common/master-select";
import { FormAlert } from "@/components/form/form-alert";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import type { TaxMode } from "../calc";
import { blankLine, LineItemsEditor, toLines, type DraftLine } from "./line-items-editor";
import { FIELD, LABEL } from "./ui";

const TAX_OPTIONS = [
  { value: "cgst_sgst", label: "CGST + SGST (Intra-State)" },
  { value: "igst", label: "IGST (Inter-State)" },
];

type Props = { projectId?: string; onClose: () => void; onCreated: (id: string) => void };

/** 95dvh blurred bottom drawer to draft a new invoice. */
export function CreateInvoiceDialog({ projectId: fixed, onClose, onCreated }: Props) {
  const projects = useResource<{ items: { id: string; name: string }[] }>(fixed ? null : "/api/projects?pageSize=100");
  const [project, setProject] = useState(fixed ?? "");
  const [type, setType] = useState("Advance");
  const [taxMode, setTaxMode] = useState<TaxMode>("cgst_sgst");
  const [lines, setLines] = useState<DraftLine[]>([blankLine()]);

  const { submit, pending, error } = useSubmit(async (values) => {
    if (!project) throw new Error("Pick a project");
    const created = await api<{ id: string }>("/api/invoices", {
      method: "POST",
      json: { projectId: project, type, taxMode, items: toLines(lines), dueDate: values.dueDate || undefined, notes: values.notes || undefined },
    });
    onCreated(created.id);
  });

  return (
    <Sheet open onOpenChange={(open) => !open && !pending && onClose()}>
      <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
        <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <ReceiptText className="h-4 w-4 text-[#007aff]" />
            <span>New Invoice</span>
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-2.5 sm:p-3.5">
            <FormAlert message={error} />

            <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {!fixed && (
                  <div className="space-y-1">
                    <label className={LABEL}>Project</label>
                    <ERPSelect value={project} onChange={setProject} searchable placeholder="Select project" options={(projects.data?.items ?? []).map((p) => ({ value: p.id, label: p.name }))} />
                  </div>
                )}
                <div className="space-y-1">
                  <label className={LABEL}>Milestone Type</label>
                  <MasterSelect category="invoice_type" value={type} onChange={setType} className="h-9 border-slate-200 bg-white" />
                </div>
                <div className="space-y-1">
                  <label className={LABEL}>GST Tax Mode</label>
                  <ERPSelect value={taxMode} onChange={(v) => setTaxMode(v as TaxMode)} options={TAX_OPTIONS} />
                </div>
                <div className="space-y-1">
                  <label className={LABEL}>Due Date (default: 7 days)</label>
                  <input name="dueDate" type="date" className={FIELD} />
                </div>
                <div className="space-y-1">
                  <label className={LABEL}>Notes</label>
                  <input name="notes" placeholder="Optional notes or terms..." className={FIELD} />
                </div>
              </div>
            </section>

            <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <h3 className="text-[13px] font-semibold text-slate-900">Line Items &amp; GST</h3>
              <LineItemsEditor lines={lines} taxMode={taxMode} onChange={setLines} />
            </section>
          </div>

          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3">
            <ERPButton variant="secondary" onClick={onClose} disabled={pending}>Cancel</ERPButton>
            <ERPButton type="submit" loading={pending}>Create Draft</ERPButton>
          </footer>
        </form>
      </SheetContent>
    </Sheet>
  );
}
