import { CircleCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { AuthLayout } from "@/modules/auth/components/auth-layout";
import { RegisterForm } from "@/modules/auth/components/register-form";

export const metadata = { title: `Create account · ${siteConfig.name}` };

const FEATURES = [
  "Lead management & pipeline tracking",
  "Automated proposal generation",
  "Project & installation management",
  "Real-time analytics dashboard",
];

const hero = (
  <>
    <h1 className="mb-5 text-[42px] font-extrabold leading-[1.12] tracking-tight text-white">
      Start managing your
      <br />
      solar projects today
    </h1>
    <p className="mb-9 max-w-[420px] text-[17px] leading-relaxed text-white/80">
      Streamline operations, close more deals, and deliver projects on time with {siteConfig.name}.
    </p>
    <div className="flex flex-col gap-4">
      {FEATURES.map((f) => (
        <div key={f} className="flex items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
            <CircleCheck className="h-4 w-4 text-white" />
          </div>
          <span className="text-[15px] text-white/90">{f}</span>
        </div>
      ))}
    </div>
  </>
);

export default function RegisterPage() {
  return (
    <AuthLayout hero={hero} title="Create your account" subtitle={`Get started with ${siteConfig.name} for free`}>
      <RegisterForm />
    </AuthLayout>
  );
}
