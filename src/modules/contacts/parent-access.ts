import { assertCan } from "@/core/rbac/can";
import type { Action, Actor } from "@/core/rbac/roles";
import type { EntityType } from "../activity/constants";
import { customersService } from "../customers/service";
import { leadsService } from "../leads/service";
import { projectsService } from "../projects/service";
import { workService } from "../work/service";

const PARENTS = {
  lead: ["leads", leadsService],
  customer: ["customers", customersService],
  project: ["projects", projectsService],
} as const;

/** Anything hanging off a lead/customer/project/survey is only reachable if that record is visible to the actor. */
export async function assertParent(actor: Actor, parent: { entityType: EntityType; entityId: string }, action: Action = "read") {
  if (parent.entityType === "survey") {
    assertCan(actor, "surveys", action);
    await workService.get(actor, "surveys", parent.entityId);
    return;
  }
  const [resource, service] = PARENTS[parent.entityType];
  assertCan(actor, resource, action);
  await service.find(actor, parent.entityId);
}
