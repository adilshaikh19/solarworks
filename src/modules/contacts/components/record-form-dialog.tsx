"use client";

import { FilePlus2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { MasterSelect } from "@/components/common/master-select";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useSubmit } from "@/lib/use-submit";
import type { FieldDef } from "../types";
import { useAssigneeOptions } from "./use-assignees";

type Props = {
  title: string;
  /** Collection URL, e.g. `/api/customers`. */
  endpoint: string;
  fields: FieldDef[];
  /** `null` = create. */
  record: { id: string } | null;
  /** Fixed values sent only on create (e.g. the parent record). */
  extra?: Record<string, string>;
  onClose: () => void;
  onSaved: () => void;
  /** Catalog modules (vendors, stock items) have no "Assigned To". */
  noAssignee?: boolean;
};

const INPUT_CLS = "h-10 border-slate-300 bg-white text-[14px] shadow-2xs focus-visible:border-[#007aff] focus-visible:ring-[#007aff]/20 sm:h-9 sm:text-[13px]";
const SELECT_CLS = "h-10 border-slate-300 bg-white text-[14px] shadow-2xs hover:border-slate-400 hover:bg-white sm:h-9 sm:text-[13px]";
const TEXTAREA_CLS = "w-full rounded-lg border border-slate-300 bg-white p-2.5 text-[13px] text-slate-900 shadow-2xs focus:border-[#007aff] focus:outline-none focus:ring-2 focus:ring-[#007aff]/15";

/** Create/edit 95dvh bottom drawer shared by Customers, Projects, Inventory, and Catalog modules. */
export function RecordFormDialog({ title, endpoint, fields, record, extra, noAssignee, onClose, onSaved }: Props) {
  const current = (record ?? {}) as Record<string, unknown>;
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const assignees = useAssigneeOptions();
  const editable = fields.filter((f) => !f.readOnly && !(record && f.createOnly));
  const all: FieldDef[] = noAssignee ? editable : [...editable, { name: "assignedTo", label: "Assigned To", options: assignees }];
  const selects = all.filter((f) => f.options || f.masterCategory);

  const { submit, pending, error } = useSubmit(async (values) => {
    const chosen = Object.fromEntries(selects.map((f) => [f.name, picked[f.name] ?? current[f.name]]).filter(([, v]) => v));
    // On create, leave blank inputs out; on edit, send them so a field can be cleared.
    const typed = record ? values : Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
    await api(record ? `${endpoint}/${record.id}` : endpoint, {
      method: record ? "PATCH" : "POST",
      json: { ...(record ? {} : extra), ...typed, ...chosen },
    });
    setDirty(false);
    onSaved();
    onClose();
  });

  const requestClose = () => (dirty ? setPendingAction(() => onClose) : onClose());

  useEffect(() => {
    if (!dirty) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r")) {
        e.preventDefault();
        setPendingAction(() => () => window.location.reload());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dirty]);

  return (
    <>
      <Sheet open onOpenChange={(open) => !open && !pending && requestClose()}>
        <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
          <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
            <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-[#007aff]"><FilePlus2 className="h-4 w-4" /></span>
              <span>{title}</span>
            </SheetTitle>
          </SheetHeader>

          <form onSubmit={submit} onChange={() => setDirty(true)} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-3.5 py-4 sm:px-8 sm:py-5">
              <FormAlert message={error} />
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {all.map((f) => {
                    const defVal = f.type === "date" && current[f.name] ? String(current[f.name]).slice(0, 10) : String(current[f.name] ?? "");
                    return (
                      <div key={f.name} className={f.type === "textarea" ? "space-y-1.5 sm:col-span-2 lg:col-span-3 xl:col-span-4" : "space-y-1.5"}>
                        <Label htmlFor={f.name} className="text-[12px] font-semibold text-slate-700">
                          {f.label}
                          {f.required && <span className="ml-0.5 text-red-500">*</span>}
                        </Label>
                        {f.masterCategory ? (
                          <MasterSelect
                            category={f.masterCategory}
                            value={picked[f.name] ?? String(current[f.name] ?? "")}
                            parentName={f.masterParentField ? (picked[f.masterParentField] ?? String(current[f.masterParentField] ?? "")) : undefined}
                            className={SELECT_CLS}
                            onChange={(v) => {
                              setDirty(true);
                              setPicked((p) => ({ ...p, [f.name]: v, ...(f.name === "state" && (p.state ?? current.state) !== v ? { city: "" } : {}) }));
                            }}
                          />
                        ) : f.options ? (
                          <ERPSelect
                            searchable={f.options.length > 6}
                            value={picked[f.name] ?? String(current[f.name] ?? "")}
                            options={f.options}
                            className={SELECT_CLS}
                            onChange={(v) => { setDirty(true); setPicked((p) => ({ ...p, [f.name]: v })); }}
                          />
                        ) : f.type === "textarea" ? (
                          <textarea id={f.name} name={f.name} rows={3} defaultValue={defVal} className={TEXTAREA_CLS} />
                        ) : (
                          <Input id={f.name} name={f.name} type={f.type ?? "text"} step={f.type === "number" ? "any" : undefined} required={f.required} defaultValue={defVal} className={INPUT_CLS} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-3 sm:px-8">
              <ERPButton variant="outline" disabled={pending} onClick={requestClose} className="flex-1 sm:flex-none">Cancel</ERPButton>
              <ERPButton type="submit" loading={pending} className="flex-1 sm:flex-none">{record ? "Save Changes" : "Create"}</ERPButton>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title="Unsaved changes"
        description="You have unsaved edits. Are you sure you want to discard them?"
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        variant="danger"
        onConfirm={() => {
          const act = pendingAction;
          setPendingAction(null);
          setDirty(false);
          act?.();
        }}
      />
    </>
  );
}
