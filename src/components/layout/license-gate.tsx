"use client";

import { authClient } from "@/core/auth/client";
import { ERPButton } from "@/components/common/erp-button";
import { LicenseLinks } from "./license-links";

/** Shown instead of the whole app once the trial has ended. There is nothing underneath it to reach. */
export function LicenseGate() {
  return (
    <div className="flex h-dvh items-center justify-center bg-slate-900/60 p-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="gate-title" className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 text-center shadow-2xl">
        <h1 id="gate-title" className="text-[18px] font-bold text-slate-900">Your 7-day free trial has ended</h1>
        <p className="text-[13px] text-slate-600">Your data is safe. Buy a plan to continue on our hosted service, or take the open-source code and host it yourself.</p>
        <div className="flex justify-center"><LicenseLinks /></div>
        <ERPButton variant="ghost" size="sm" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Sign out</ERPButton>
      </div>
    </div>
  );
}
