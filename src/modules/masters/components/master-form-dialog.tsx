"use client";

import { useEffect, useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api-client";
import { MASTER_META, type MasterCategory } from "../constants";

export type MasterRow = {
  id: string;
  category: string;
  name: string;
  parentId: string | null;
  parentName: string | null;
  isActive: boolean;
};

type Props = {
  category: MasterCategory;
  record: MasterRow | null;
  onClose: () => void;
  onSaved: () => void;
};

/** Create/edit dialog for any master category (supports optional parent linking). */
export function MasterFormDialog({ category, record, onClose, onSaved }: Props) {
  const meta = MASTER_META[category];
  const [name, setName] = useState(record?.name ?? "");
  const [parentId, setParentId] = useState(record?.parentId ?? "");
  const [parents, setParents] = useState<{ value: string; label: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!meta.parentCategory) return;
    let cancelled = false;
    void api<MasterRow[]>(`/api/masters?category=${meta.parentCategory}`).then((rows) => {
      if (!cancelled) setParents(rows.map((r) => ({ value: r.id, label: r.name })));
    });
    return () => {
      cancelled = true;
    };
  }, [meta.parentCategory]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const payload = { name: name.trim(), parentId: parentId || null };
      if (record) {
        await api(`/api/masters/${record.id}`, { method: "PATCH", json: payload });
      } else {
        await api("/api/masters", { method: "POST", json: { ...payload, category } });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save master entry");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-[15px] font-semibold text-slate-900">
            {record ? `Edit ${meta.singular}` : `Add ${meta.singular}`}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <FormAlert message={error} />
          {meta.parentCategory && (
            <div className="space-y-1.5">
              <Label className="text-[12px] font-semibold text-slate-700">
                {MASTER_META[meta.parentCategory].singular}
              </Label>
              <ERPSelect
                searchable
                value={parentId}
                options={[{ value: "", label: `None / Global` }, ...parents]}
                onChange={setParentId}
                className="h-9 border-slate-300 bg-white text-[13px]"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="master-name" className="text-[12px] font-semibold text-slate-700">
              {meta.singular} Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="master-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              className="h-9 border-slate-300 bg-white text-[13px]"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <ERPButton variant="outline" disabled={saving} onClick={onClose}>
              Cancel
            </ERPButton>
            <ERPButton type="submit" loading={saving} disabled={!name.trim()}>
              {record ? "Save Changes" : "Create"}
            </ERPButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
