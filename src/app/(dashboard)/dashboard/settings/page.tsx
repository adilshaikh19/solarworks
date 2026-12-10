import { redirect } from "next/navigation";
import { requirePage } from "@/core/auth/require-page";
import { CompanyForm } from "@/modules/tenants/components/company-form";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { actor } = await requirePage("users");
  if (actor.role !== "admin") redirect("/dashboard");
  return <CompanyForm />;
}
