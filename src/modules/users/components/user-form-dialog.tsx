"use client";

import { Crown, Eye, EyeOff, KeyRound, Lock, Mail, Phone, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { ERPSelect } from "@/components/common/erp-select";
import { FormAlert } from "@/components/form/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import { useSubmit } from "@/lib/use-submit";
import type { RoleItem } from "../roles-service";
import type { UserRow } from "../types";
import { PermissionsMatrix } from "./permissions-matrix";

type Props = { user: UserRow | null; isSelf?: boolean; onClose: () => void; onSaved: () => void };

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "disabled", label: "Inactive" },
];

function randomPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

/** 95dvh drawer to create or edit a team member, their role, and optional custom module access. */
export function UserFormDialog({ user, isSelf, onClose, onSaved }: Props) {
  const editing = !!user;
  const locked = isSelf || user?.isSuperAdmin;
  const rolesRes = useResource<RoleItem[]>("/api/roles");
  const roles = rolesRes.data ?? [];
  const roleOptions = roles.map((r) => ({ value: r.slug, label: r.name }));

  const [role, setRole] = useState(user?.role ?? "sales_executive");
  const [status, setStatus] = useState(user?.isActive === false ? "disabled" : "active");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [customAccess, setCustomAccess] = useState(Array.isArray(user?.permissions));
  const [grants, setGrants] = useState<string[]>(user?.permissions ?? []);

  const selectedRole = roles.find((r) => r.slug === role);
  const effectiveGrants = customAccess ? grants : (selectedRole?.grants ?? []);

  const { submit, pending, error } = useSubmit(async (values) => {
    const permissions = user?.isSuperAdmin ? undefined : customAccess ? grants : null;
    if (editing) {
      const body = locked
        ? { name: values.name, phone: values.phone, department: values.department }
        : { name: values.name, phone: values.phone, department: values.department, role, isActive: status === "active", permissions };
      await api(`/api/users/${user.id}`, { method: "PATCH", json: body });
      if (password.trim()) {
        await api(`/api/users/${user.id}/reset-password`, { method: "POST", json: { password: password.trim() } });
      }
    } else {
      await api("/api/users", {
        method: "POST",
        json: { name: values.name, email: values.email, password, phone: values.phone, department: values.department, role, permissions },
      });
    }
    onSaved();
    onClose();
  });

  return (
    <Sheet open onOpenChange={(open) => !open && !pending && onClose()}>
      <SheetContent side="bottom" className="flex w-full flex-col gap-0 overflow-hidden rounded-t-2xl p-0 data-[side=bottom]:h-[95dvh]">
        <SheetHeader className="shrink-0 border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <UserIcon className="h-4 w-4 text-[#007aff]" />
            <span>{editing ? `Edit ${user.name}` : "Add Team Member"}</span>
            {user?.isSuperAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                <Crown className="h-3 w-3" /> Super Admin
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-3.5 sm:p-5">
            <FormAlert message={error} />
            {user?.isSuperAdmin && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-[12.5px] text-amber-900">
                <strong>Protected Owner Account:</strong> Super Admin has full access and cannot be deactivated, deleted, or restricted.
              </div>
            )}

            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Full Name" name="name" icon={UserIcon} defaultValue={user?.name} placeholder="Asha Rao" required />
                <Field label="Email" name="email" type="email" icon={Mail} defaultValue={user?.email} placeholder="asha@company.com" disabled={editing} required={!editing} />
                {(!editing || !user?.isSuperAdmin || isSelf) && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-[12px] font-semibold text-slate-700">{editing ? "Reset Password" : "Password *"}</Label>
                      <button type="button" onClick={() => { setPassword(randomPassword()); setShowPass(true); }} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#007aff] hover:underline">
                        <KeyRound className="h-3 w-3" /> Generate
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required={!editing} placeholder={editing ? "Leave blank to keep current" : "Min 8 characters"} className="h-9 border-slate-300 pl-9 pr-9 text-[13px]" />
                      <button type="button" onClick={() => setShowPass((s) => !s)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle password">
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}
                <Field label="Phone" name="phone" icon={Phone} defaultValue={user?.phone ?? ""} placeholder="+91 98765 43210" />
                <Field label="Department" name="department" icon={UserIcon} defaultValue={user?.department ?? ""} placeholder="Sales / Engineering" />
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-semibold text-slate-700">Role</Label>
                  <ERPSelect searchable value={role} onChange={(v) => { setRole(v); if (!customAccess) setGrants(roles.find((r) => r.slug === v)?.grants ?? []); }} options={roleOptions.length ? roleOptions : [{ value: role, label: role }]} disabled={locked} className="h-9 border-slate-300 bg-white" />
                </div>
                {editing && (
                  <div className="space-y-1.5">
                    <Label className="text-[12px] font-semibold text-slate-700">Status</Label>
                    <ERPSelect value={status} onChange={setStatus} options={STATUS_OPTIONS} disabled={locked} className="h-9 border-slate-300 bg-white" />
                  </div>
                )}
              </div>
            </section>

            {!user?.isSuperAdmin && (
              <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[13px] font-semibold text-slate-900">Module Access</h3>
                    <p className="text-[11.5px] text-slate-500">Inherit permissions from the selected role or customize access for this user.</p>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12px] font-medium text-slate-700">
                    <input type="checkbox" checked={customAccess} onChange={(e) => { const on = e.target.checked; setCustomAccess(on); if (on && grants.length === 0) setGrants(selectedRole?.grants ?? []); }} className="h-4 w-4 accent-[#007aff]" />
                    <span>Custom Access Override</span>
                  </label>
                </div>
                <PermissionsMatrix grants={effectiveGrants} disabled={!customAccess} onChange={setGrants} />
              </section>
            )}
          </div>

          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3">
            <ERPButton variant="secondary" onClick={onClose} disabled={pending}>Cancel</ERPButton>
            <ERPButton type="submit" loading={pending}>{editing ? "Save Changes" : "Create Member"}</ERPButton>
          </footer>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Field({ label, name, icon: Icon, type = "text", defaultValue, placeholder, required, disabled }: {
  label: string; name: string; icon: typeof UserIcon; type?: string; defaultValue?: string; placeholder?: string; required?: boolean; disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[12px] font-semibold text-slate-700">{label}{required && " *"}</Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} required={required} disabled={disabled} className="h-9 border-slate-300 pl-9 text-[13px]" />
      </div>
    </div>
  );
}
