import { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { AuthLayout } from "@/modules/auth/components/auth-layout";
import { ResetForm } from "@/modules/auth/components/reset-form";

export const metadata = { title: `Reset password · ${siteConfig.name}` };

export default function ResetPasswordPage() {
  return (
    <AuthLayout hero={<h1 className="text-[44px] font-extrabold leading-[1.08] tracking-tight text-white">Choose a new<br />password.</h1>} title="Reset password" subtitle="Pick something you have not used before">
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthLayout>
  );
}
