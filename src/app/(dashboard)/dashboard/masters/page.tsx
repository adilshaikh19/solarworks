import { requirePage } from "@/core/auth/require-page";
import { MastersView } from "@/modules/masters/components/masters-view";

export const metadata = { title: "Masters" };

export default async function MastersPage() {
  const { may } = await requirePage("masters");
  return <MastersView canCreate={may("create")} canUpdate={may("update")} />;
}
