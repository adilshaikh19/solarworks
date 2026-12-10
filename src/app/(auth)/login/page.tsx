import { AuthLayout } from "@/modules/auth/components/auth-layout";
import { LoginForm } from "@/modules/auth/components/login-form";
import { siteConfig } from "@/config/site";

export const metadata = { title: `Sign in · ${siteConfig.name}` };

const hero = (
  <>
    <h1 className="mb-6 text-[44px] font-extrabold leading-[1.08] tracking-tight text-white xl:text-[52px]">
      Hello
      <br />
      {siteConfig.name}! 👋
    </h1>
    <p className="text-[17px] font-normal leading-relaxed text-white/85 xl:text-[18px]">
      Streamline your entire solar operations from leads to installation. Get highly productive through automation and
      manage your solar business with ease!
    </p>
  </>
);

export default function LoginPage() {
  return (
    <AuthLayout hero={hero} title="Welcome back" subtitle="Sign in to your account to continue">
      <LoginForm />
    </AuthLayout>
  );
}
