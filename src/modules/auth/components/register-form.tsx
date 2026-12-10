"use client";

import { ArrowRight, Building2, Loader2, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormAlert } from "@/components/form/form-alert";
import { IconInput } from "@/components/form/icon-input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/core/auth/client";
import { api } from "@/lib/api-client";
import { getCountry } from "@/lib/countries";
import { phoneError } from "@/lib/phone";
import { useSubmit } from "@/lib/use-submit";
import { PhoneField } from "./phone-field";

export function RegisterForm() {
  const router = useRouter();
  const { submit, pending, error } = useSubmit(async (v) => {
    if (v.password !== v.confirmPassword) throw new Error("Passwords do not match");
    const country = getCountry(v.country ?? "");
    const invalidPhone = country && phoneError(country.dialCode, v.phone ?? "");
    if (invalidPhone) throw new Error(invalidPhone);

    await api("/api/register", { method: "POST", json: v });
    const res = await authClient.signIn.email({ email: v.email ?? "", password: v.password ?? "" });
    if (res.error) throw new Error(res.error.message ?? "Account created, but sign-in failed");
    router.push("/dashboard");
    router.refresh();
  });

  return (
    <>
      <FormAlert message={error} />
      <form onSubmit={submit} className="space-y-4">
        <IconInput label="Company Name" name="companyName" icon={Building2} placeholder="Sun Power Energy" autoComplete="organization" required />
        <IconInput label="Full Name" name="name" icon={User} placeholder="John Doe" autoComplete="name" required />
        <IconInput label="Email Address" name="email" type="email" icon={Mail} placeholder="you@company.com" autoComplete="email" required />
        <PhoneField />
        <IconInput label="Password" name="password" type="password" icon={Lock} placeholder="Min. 8 characters" minLength={8} autoComplete="new-password" required />
        <IconInput label="Confirm Password" name="confirmPassword" type="password" icon={Lock} placeholder="Re-enter your password" autoComplete="new-password" required />

        <Button type="submit" size="lg" disabled={pending} className="mt-2 h-11 w-full cursor-pointer gap-2 rounded-xl text-[15px] font-semibold">
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary transition-colors hover:text-primary/80">
          Sign in
        </Link>
      </p>
    </>
  );
}
