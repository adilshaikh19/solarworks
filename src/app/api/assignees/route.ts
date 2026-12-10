import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { assertCan } from "@/core/rbac/can";
import { listAssignees } from "@/modules/contacts/assignees";

export const GET = route(async () => {
  const actor = await getActor();
  assertCan(actor, "leads", "read");
  return listAssignees(actor.tenantId);
});
