import { getActor } from "@/core/auth/actor";
import { DashboardView } from "@/modules/dashboard/components/dashboard-view";
import { usersService } from "@/modules/users/service";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const me = await usersService.getSelf(await getActor());
  return <DashboardView name={me.name.split(" ")[0] ?? me.name} />;
}
