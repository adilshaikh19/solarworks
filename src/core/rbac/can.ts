import { errors } from "../errors";
import { GRANTS } from "./grants";
import type { Action, Actor, BuiltinRole } from "./roles";

export function can(actorOrRole: Actor | string, resource: string, action: Action): boolean {
  if (typeof actorOrRole === "object") {
    if (actorOrRole.isSuperAdmin) return true;
    const grants = actorOrRole.grants ?? GRANTS[actorOrRole.role as BuiltinRole] ?? [];
    return grants.includes("*") || grants.includes(`${resource}:*`) || grants.includes(`${resource}:${action}`);
  }
  const grants = GRANTS[actorOrRole as BuiltinRole] ?? [];
  return grants.includes("*") || grants.includes(`${resource}:*`) || grants.includes(`${resource}:${action}`);
}

/** Call at the top of every service method: `assertCan(actor, "leads", "create")`. */
export function assertCan(actor: Actor, resource: string, action: Action): void {
  if (!can(actor, resource, action)) {
    throw errors.forbidden(`Role "${actor.role}" cannot ${action} ${resource}`);
  }
}
