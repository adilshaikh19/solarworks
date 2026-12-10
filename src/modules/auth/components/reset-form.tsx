"use client";

import { Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormAlert } from "@/components/form/form-alert";
import { IconInput } from "@/components/form/icon-input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/core/auth/client";
import { useSubmit } from "@/lib/use-submit";

export function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const { submit, pending, error } = useSubmit(async ({ password, confirm }) => {
    if (password !== confirm) throw new Error("Passwords do not match");
    const res = await authClient.resetPassword({ newPassword: password ?? "", token: token ?? "" });
    if (res.error) throw new Error(res.error.message ?? "This link is invalid or has expired");
    router.push("/login");
  });

  if (!token) {
    return (
      <p className="text-[14px] text-slate-600">
        This reset link is invalid. <Link href="/forgot-password" className="font-bold text-primary">Request a new one</Link>.
      </p>
    );
  }
  return (
    <>
      <FormAlert message={error} />
      <form onSubmit={submit} className="space-y-5">
        <IconInput label="New Password" name="password" type="password" icon={Lock} placeholder="At least 8 characters" autoComplete="new-password" required />
        <IconInput label="Confirm Password" name="confirm" type="password" icon={Lock} placeholder="Repeat the password" autoComplete="new-password" required />
        <Button type="submit" size="lg" disabled={pending} className="h-11 w-full cursor-pointer gap-2 rounded-xl text-[15px] font-semibold">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Set new password
        </Button>
      </form>
    </>
  );
}
