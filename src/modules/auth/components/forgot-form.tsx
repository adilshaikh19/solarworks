"use client";

import { Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FormAlert } from "@/components/form/form-alert";
import { IconInput } from "@/components/form/icon-input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/core/auth/client";
import { useSubmit } from "@/lib/use-submit";

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const { submit, pending, error } = useSubmit(async ({ email }) => {
    const res = await authClient.requestPasswordReset({ email: email ?? "", redirectTo: "/reset-password" });
    if (res.error) throw new Error(res.error.message ?? "Could not send the reset link");
    setSent(true);
  });

  if (sent) {
    return (
      <p className="rounded-xl bg-emerald-50 p-4 text-[14px] text-emerald-800">
        If an account exists for that email, a reset link is on its way. It is valid for one hour.
      </p>
    );
  }
  return (
    <>
      <FormAlert message={error} />
      <form onSubmit={submit} className="space-y-5">
        <IconInput label="Email Address" name="email" type="email" icon={Mail} placeholder="you@company.com" autoComplete="email" required />
        <Button type="submit" size="lg" disabled={pending} className="h-11 w-full cursor-pointer gap-2 rounded-xl text-[15px] font-semibold">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Send reset link
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-bold text-primary hover:text-primary/80">Back to sign in</Link>
      </p>
    </>
  );
}
