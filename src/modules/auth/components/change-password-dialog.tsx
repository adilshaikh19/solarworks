"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/core/auth/client";
import { useSubmit } from "@/lib/use-submit";

/** Modal for any logged-in user to change their own password. */
export function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [done, setDone] = useState(false);
  const { submit, pending, error } = useSubmit(async ({ currentPassword, newPassword, confirmPassword }, form) => {
    if ((newPassword ?? "").length < 8) throw new Error("New password must be at least 8 characters");
    if (newPassword !== confirmPassword) throw new Error("New passwords do not match");
    const res = await authClient.changePassword({
      currentPassword: currentPassword ?? "",
      newPassword: newPassword ?? "",
      revokeOtherSessions: true,
    });
    if (res.error) throw new Error(res.error.message ?? "Could not change password");
    form.reset();
    setDone(true);
    setTimeout(() => { setDone(false); onOpenChange(false); }, 1000);
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!pending) { setDone(false); onOpenChange(o); } }}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="border-b border-slate-200 bg-white px-5 py-3.5 text-left">
          <DialogTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <KeyRound className="h-4 w-4 text-[#007aff]" />
            <span>Change Password</span>
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4 bg-white p-5">
          {error && <FormAlert message={error} />}
          {done && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[12.5px] font-medium text-emerald-700">Password updated successfully.</p>}
          <div className="space-y-1.5">
            <Label htmlFor="cp-current" className="text-[12px] font-semibold text-slate-700">Current Password</Label>
            <Input id="cp-current" name="currentPassword" type="password" required autoComplete="current-password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-new" className="text-[12px] font-semibold text-slate-700">New Password</Label>
            <Input id="cp-new" name="newPassword" type="password" required minLength={8} placeholder="At least 8 characters" autoComplete="new-password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-confirm" className="text-[12px] font-semibold text-slate-700">Confirm New Password</Label>
            <Input id="cp-confirm" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <ERPButton type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={pending}>Cancel</ERPButton>
            <ERPButton type="submit" loading={pending}>Update Password</ERPButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
