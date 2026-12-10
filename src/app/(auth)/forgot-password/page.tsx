import { siteConfig } from "@/config/site";
import { AuthLayout } from "@/modules/auth/components/auth-layout";
import { ForgotForm } from "@/modules/auth/components/forgot-form";

export const metadata = { title: `Forgot password · ${siteConfig.name}` };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout hero={<h1 className="text-[44px] font-extrabold leading-[1.08] tracking-tight text-white">Locked out?<br />It happens.</h1>} title="Forgot password" subtitle="Enter your email and we will send a reset link">
      <ForgotForm />
    </AuthLayout>
  );
}
