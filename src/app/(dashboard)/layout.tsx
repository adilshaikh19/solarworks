import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getActorAndLicense } from "@/core/auth/actor";
import { LicenseGate } from "@/components/layout/license-gate";
import { usersService } from "@/modules/users/service";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getActorAndLicense().catch(() => null);
  if (!session) redirect("/login");
  const { actor, license } = session;
  // Trial over: render nothing but the upgrade screen, so no page of the app is built for this company.
  if (license.state === "expired") return <LicenseGate />;

  const me = await usersService.getSelf(actor);
  return (
    <DashboardShell user={{ name: me.name, email: me.email, role: actor.role }} role={actor.role} license={license}>
      {children}
    </DashboardShell>
  );
}
