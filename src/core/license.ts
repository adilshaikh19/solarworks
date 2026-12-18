import { eq } from "drizzle-orm";
import { tenants } from "../modules/tenants/schema";
import { getDb } from "./db/client";
import { getEnv } from "./env";

export type License =
  | { state: "paid" } // paid, or a self-hosted copy with the trial turned off
  | { state: "trial"; daysLeft: number }
  | { state: "expired" };

/** Pure rule, kept apart so it can be tested. */
export function licenseOf(plan: string, trialEndsAt: Date, now = Date.now(), enforced = true): License {
  if (!enforced || plan === "paid") return { state: "paid" };
  const left = trialEndsAt.getTime() - now;
  return left > 0 ? { state: "trial", daysLeft: Math.ceil(left / 86_400_000) } : { state: "expired" };
}

/** Read from the database on every call, so nothing on the client can extend a trial. */
export async function getLicense(tenantId: string): Promise<License> {
  const enforced = getEnv().TRIAL_ENFORCED === "true";
  if (!enforced) return { state: "paid" };
  const [t] = await getDb().select({ plan: tenants.plan, trialEndsAt: tenants.trialEndsAt }).from(tenants).where(eq(tenants.id, tenantId));
  return t ? licenseOf(t.plan, t.trialEndsAt) : { state: "expired" };
}
