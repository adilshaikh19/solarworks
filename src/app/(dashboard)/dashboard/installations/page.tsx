import { requirePage } from "@/core/auth/require-page";
import { InstallationsView } from "@/modules/installations/components/installations-view";

export const metadata = { title: "Installations" };

export default async function Page() {
  const { may } = await requirePage("installations");
  return <InstallationsView canCreate={may("create")} canUpdate={may("update")} />;
}
