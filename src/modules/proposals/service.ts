import { and, desc, eq, ne } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activityService } from "../activity/service";
import { assertParent } from "../contacts/parent-access";
import { customers } from "../customers/schema";
import { leads } from "../leads/schema";
import { surveys } from "../work/schema";
import type { Parent } from "../work/validators";
import { calculate } from "./calc";
import { defaultConfig } from "./defaults";
import { proposals } from "./schema";
import type { UpdateProposalInput } from "./validators";

const mine = (actor: Actor, id: string) => and(eq(proposals.tenantId, actor.tenantId), eq(proposals.id, id));

async function find(actor: Actor, id: string) {
  const [row] = await getDb().select().from(proposals).where(mine(actor, id));
  if (!row) throw errors.notFound("Proposal not found");
  await assertParent(actor, row);
  return row;
}

function consumerTypeOf(propertyType?: string | null): "LT_DS" | "LT_NDS" | "HT" {
  const p = (propertyType ?? "").toLowerCase();
  if (p === "industrial") return "HT";
  if (p === "commercial" || p === "agricultural") return "LT_NDS";
  return "LT_DS";
}

export const proposalsService = {
  async list(actor: Actor, parent: Parent) {
    assertCan(actor, "proposals", "read");
    await assertParent(actor, parent);
    return getDb()
      .select()
      .from(proposals)
      .where(and(eq(proposals.tenantId, actor.tenantId), eq(proposals.entityType, parent.entityType), eq(proposals.entityId, parent.entityId)))
      .orderBy(desc(proposals.createdAt));
  },

  async get(actor: Actor, id: string) {
    assertCan(actor, "proposals", "read");
    const row = await find(actor, id);
    return { ...row, totals: calculate(row.config) };
  },

  async create(actor: Actor, parent: Parent) {
    assertCan(actor, "proposals", "create");
    await assertParent(actor, parent);
    const db = getDb();
    const config = defaultConfig();

    const [survey] = await db
      .select({ recommendedKw: surveys.recommendedKw, shadowFreeArea: surveys.shadowFreeArea, status: surveys.status })
      .from(surveys)
      .where(and(eq(surveys.tenantId, actor.tenantId), eq(surveys.entityType, parent.entityType), eq(surveys.entityId, parent.entityId)))
      .orderBy(desc(surveys.createdAt))
      .limit(1);

    let leadId: string | null = parent.entityType === "lead" ? parent.entityId : null;
    if (!leadId && parent.entityType === "customer") {
      const [cust] = await db.select({ originalLeadId: customers.originalLeadId }).from(customers).where(eq(customers.id, parent.entityId));
      leadId = cust?.originalLeadId ?? null;
    }

    const [lead] = leadId
      ? await db.select().from(leads).where(and(eq(leads.tenantId, actor.tenantId), eq(leads.id, leadId)))
      : [];

    if (lead) config.consumerType = consumerTypeOf(lead.propertyType);
    const leadKw = Number.parseFloat(lead?.systemSize ?? "");
    if (survey?.recommendedKw && survey.recommendedKw > 0) config.pricing.capacityKW = survey.recommendedKw;
    else if (Number.isFinite(leadKw) && leadKw > 0) config.pricing.capacityKW = leadKw;
    if (survey?.shadowFreeArea && survey.shadowFreeArea > 0) config.pricing.rooftopAreaSqFt = survey.shadowFreeArea;

    const [row] = await db
      .insert(proposals)
      .values({ ...parent, tenantId: actor.tenantId, createdBy: actor.userId, config, grandTotal: calculate(config).grandTotal })
      .returning({ id: proposals.id });
    await activityService.log(actor, { ...parent, kind: "created", body: "Proposal drafted" });
    return row!;
  },

  async update(actor: Actor, id: string, { config: patch, ...fields }: UpdateProposalInput) {
    assertCan(actor, "proposals", "update");
    const before = await find(actor, id);
    const config = { ...before.config, ...patch };
    const grandTotal = calculate(config).grandTotal;
    const db = getDb();
    await db.update(proposals).set({ ...fields, config, grandTotal }).where(mine(actor, id));

    if (fields.status === "accepted") {
      // Only one proposal may be accepted per lead/customer at a time.
      await db
        .update(proposals)
        .set({ status: "rejected" })
        .where(
          and(
            eq(proposals.tenantId, actor.tenantId),
            eq(proposals.entityType, before.entityType),
            eq(proposals.entityId, before.entityId),
            eq(proposals.status, "accepted"),
            ne(proposals.id, id),
          ),
        );
      if (before.entityType === "lead") {
        await db
          .update(leads)
          .set({ systemSize: `${config.pricing.capacityKW}kW`, estimatedValue: grandTotal })
          .where(and(eq(leads.tenantId, actor.tenantId), eq(leads.id, before.entityId)));
      }
    }
    if (fields.status && fields.status !== before.status) {
      const { entityType, entityId } = before;
      await activityService.log(actor, { entityType, entityId, kind: "status_changed", body: `Proposal: ${before.status} → ${fields.status}` });
    }
    return this.get(actor, id);
  },

  /** Hard delete, admins only (as before). */
  async remove(actor: Actor, id: string) {
    if (actor.role !== "admin") throw errors.forbidden("Only an admin can delete proposals");
    const row = await find(actor, id);
    await getDb().delete(proposals).where(mine(actor, id));
    await activityService.log(actor, { entityType: row.entityType, entityId: row.entityId, kind: "updated", body: "Proposal deleted" });
    return { id };
  },
};
