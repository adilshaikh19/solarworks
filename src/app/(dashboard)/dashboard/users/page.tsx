import { redirect } from "next/navigation";
import { getActorOrNull } from "@/core/auth/actor";
import { can } from "@/core/rbac/can";
import { UsersView } from "@/modules/users/components/users-view";

export const metadata = { title: "User Management" };
export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const actor = await getActorOrNull();
  if (!actor) redirect("/login");
  if (!can(actor.role, "users", "read")) redirect("/dashboard");

  return <UsersView currentUserId={actor.userId} canManage={can(actor.role, "users", "update")} />;
}
