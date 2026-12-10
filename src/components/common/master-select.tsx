"use client";

import { useEffect, useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api-client";
import { MASTER_META, type MasterCategory } from "@/modules/masters/constants";

type MasterItem = { id: string; category: string; name: string; parentId: string | null };

type Props = {
  category: MasterCategory;
  value?: string | null;
  parentName?: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

/** Generic master-data dropdown with search and inline "+ Add New" popup. */
export function MasterSelect({ category, value, parentName, onChange, disabled, className }: Props) {
  const meta = MASTER_META[category];
  const [items, setItems] = useState<MasterItem[]>([]);
  const [parentId, setParentId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchMasters() {
      let resolvedParent: string | null = null;
      if (meta.parentCategory && parentName) {
        const parents = await api<MasterItem[]>(`/api/masters?category=${meta.parentCategory}`);
        resolvedParent = parents.find((p) => p.name.toLowerCase() === parentName.toLowerCase())?.id ?? null;
      }
      const qs = new URLSearchParams({ category });
      if (resolvedParent) qs.set("parentId", resolvedParent);
      const list = await api<MasterItem[]>(`/api/masters?${qs.toString()}`);
      if (!cancelled) {
        setParentId(resolvedParent);
        setItems(list);
      }
    }
    void fetchMasters();
    return () => {
      cancelled = true;
    };
  }, [category, meta.parentCategory, parentName, reloadKey]);

  async function handleCreate() {
    const trimmed = draftName.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    setError(null);
    try {
      const created = await api<MasterItem>("/api/masters", {
        method: "POST",
        json: { category, name: trimmed, parentId },
      });
      setReloadKey((k) => k + 1);
      onChange(created.name);
      setAdding(false);
      setDraftName("");
    } catch (e) {
      setError(e instanceof Error ? e.message : `Could not add ${meta.singular.toLowerCase()}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ERPSelect
        searchable
        disabled={disabled}
        value={value ?? ""}
        options={items.map((i) => i.name)}
        placeholder={`Select ${meta.singular}...`}
        className={className}
        createLabel={`Add New ${meta.singular}`}
        onChange={onChange}
        onCreateNew={(q) => {
          setError(null);
          setDraftName(q);
          setAdding(true);
        }}
      />

      <Dialog open={adding} onOpenChange={(open) => !saving && setAdding(open)}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-[15px] font-semibold text-slate-900">Add New {meta.singular}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <FormAlert message={error} />
            {meta.parentCategory && parentName && (
              <p className="rounded-md bg-slate-100 px-2.5 py-1.5 text-[12px] text-slate-600">
                Under {MASTER_META[meta.parentCategory].singular}: <span className="font-semibold text-slate-900">{parentName}</span>
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor={`master-${category}`} className="text-[12px] font-semibold text-slate-700">
                {meta.singular} Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id={`master-${category}`}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleCreate();
                  }
                }}
                placeholder={`Enter ${meta.singular.toLowerCase()} name...`}
                autoFocus
                className="h-9 border-slate-300 bg-white text-[13px]"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <ERPButton variant="outline" disabled={saving} onClick={() => setAdding(false)}>
              Cancel
            </ERPButton>
            <ERPButton loading={saving} disabled={!draftName.trim()} onClick={() => void handleCreate()}>
              Save & Select
            </ERPButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
