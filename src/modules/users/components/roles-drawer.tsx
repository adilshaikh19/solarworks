"use client";

import { Plus, Shield, Trash2 } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { cn } from "@/lib/utils";
import type { RoleItem } from "../roles-service";
import { PermissionsMatrix } from "./permissions-matrix";

/** 95dvh drawer for Super Admin / Admin to create custom roles and configure module permissions. */
export function RolesDrawer({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const { data: roles, refresh } = useResource<RoleItem[]>("/api/roles");
  const [selectedId, setSelectedId] = useState<string>("sales_executive");
  const [creating, setCreating] = useState(false);
  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftGrants, setDraftGrants] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null);

  const list = roles ?? [];
  const active = creating ? null : list.find((r) => r.id === selectedId || r.slug === selectedId) ?? list[0];
  const name = creating ? (draftName ?? "") : (draftName ?? active?.name ?? "");
  const grants = creating ? (draftGrants ?? []) : (draftGrants ?? active?.grants ?? []);

  const selectRole = (id: string) => {
    setCreating(false);
    setSelectedId(id);
    setDraftName(null);
    setDraftGrants(null);
    setMsg(null);
  };

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      if (creating) {
        const created = await api<{ id: string }>("/api/roles", { method: "POST", json: { name, grants } });
        selectRole(created.id);
      } else if (active) {
        const target = active.isBuiltin ? active.slug : active.id;
        await api(`/api/roles/${target}`, { method: "PATCH", json: { name, grants } });
        setDraftName(null);
        setDraftGrants(null);
      }
      refresh();
      onChanged();
      setMsg({ text: "Role permissions saved." });
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : "Failed to save role", err: true });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!active || active.isBuiltin) return;
    setBusy(true);
    setMsg(null);
    try {
      await api(`/api/roles/${active.id}`, { method: "DELETE" });
      selectRole("sales_executive");
      refresh();
      onChanged();
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : "Failed to delete role", err: true });
    } finally {
      setBusy(false);
    }
  };

  const isLockedAdmin = !creating && active?.slug === "admin";

  return (
    <Sheet open onOpenChange={(open) => !open && !busy && onClose()}>
      <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
        <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <div className="flex items-center justify-between pr-8">
            <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <Shield className="h-4 w-4 text-[#007aff]" />
              <span>Roles &amp; Access Control</span>
            </SheetTitle>
            <ERPButton size="sm" variant="secondary" icon={Plus} onClick={() => { setCreating(true); setDraftName(""); setDraftGrants([]); setMsg(null); }}>
              New Role
            </ERPButton>
          </div>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
          <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-[#f4f6f9] p-2.5 md:w-[220px] md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
            {list.map((r) => {
              const on = !creating && (active?.id === r.id || active?.slug === r.slug);
              return (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => selectRole(r.id)}
                  className={cn(
                    "shrink-0 rounded-md px-3 py-2 text-left text-[12.5px] transition-colors md:w-full",
                    on ? "border border-slate-200 bg-white font-semibold text-[#007aff] shadow-2xs" : "font-medium text-slate-600 hover:bg-slate-200/60",
                  )}
                >
                  {r.name}
                </button>
              );
            })}
          </aside>

          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4 sm:p-5">
            {msg && (msg.err ? <FormAlert message={msg.text} /> : <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12.5px] font-medium text-emerald-800">{msg.text}</p>)}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-[220px] flex-1 space-y-1">
                  <Label className="text-[11.5px] font-medium text-slate-600">Role Name</Label>
                  <Input value={name} disabled={isLockedAdmin} onChange={(e) => setDraftName(e.target.value)} placeholder="e.g. Telecaller, Site Engineer" className="h-9 border-slate-300" />
                </div>
                {!creating && active && !active.isBuiltin && (
                  <ERPButton size="sm" variant="danger" icon={Trash2} loading={busy} onClick={() => void remove()}>Delete Role</ERPButton>
                )}
              </div>
              {isLockedAdmin && <p className="text-[12px] text-slate-500">Admin role always has full access across all modules.</p>}
              <PermissionsMatrix grants={grants} disabled={isLockedAdmin} onChange={setDraftGrants} />
            </div>
          </div>
        </div>

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3">
          <ERPButton variant="secondary" onClick={onClose} disabled={busy}>Close</ERPButton>
          {!isLockedAdmin && <ERPButton loading={busy} disabled={!name.trim()} onClick={() => void save()}>{creating ? "Create Role" : "Save Permissions"}</ERPButton>}
        </footer>
      </SheetContent>
    </Sheet>
  );
}
