import { redirect } from "next/navigation";
import { can } from "../rbac/can";
import type { Action } from "../rbac/roles";
import { AppError } from "../errors";
import { getActor } from "./actor";

/** Page guard: signed in and allowed to read the resource. Returns the actor plus a `may()` helper. */
export async function requirePage(resource: string) {
  // Expired trial: back to the dashboard, which shows only the upgrade screen.
  const actor = await getActor().catch((e: unknown) => (e instanceof AppError && e.code === "payment_required" ? "expired" : null));
  if (actor === "expired") redirect("/dashboard");
  if (!actor) redirect("/login");
  if (!can(actor, resource, "read")) redirect("/dashboard");
  return { actor, may: (action: Action, on = resource) => can(actor, on, action) };
}
