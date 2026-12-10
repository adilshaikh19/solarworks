"use client";

import { ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormAlert } from "@/components/form/form-alert";
import { IconInput } from "@/components/form/icon-input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/core/auth/client";
import { useSubmit } from "@/lib/use-submit";

export function LoginForm() {
  const router = useRouter();
  const { submit, pending, error } = useSubmit(async ({ email, password }) => {
    const res = await authClient.signIn.email({ email: email ?? "", password: password ?? "" });
    if (res.error) throw new Error(res.error.message ?? "Invalid email or password");
    router.push("/dashboard");
    router.refresh();
  });

  return (
    <>
      <FormAlert message={error} />
      <form onSubmit={submit} className="space-y-5">
        <IconInput label="Email Address" name="email" type="email" icon={Mail} placeholder="you@company.com" autoComplete="email" required />
        <IconInput label="Password" name="password" type="password" icon={Lock} placeholder="Enter your password" autoComplete="current-password" required />

        <div className="flex items-center justify-end">
          <Link href="/forgot-password" className="text-[13px] font-semibold text-primary transition-colors hover:text-primary/80">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" disabled={pending} className="h-11 w-full cursor-pointer gap-2 rounded-xl text-[15px] font-semibold">
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-bold text-primary transition-colors hover:text-primary/80">
          Create account
        </Link>
      </p>
    </>
  );
}
