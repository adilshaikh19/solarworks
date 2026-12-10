import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activities } from "../activity/schema";
import { activityService } from "../activity/service";
import { customers } from "../customers/schema";
import { files } from "../files/schema";
import { projects } from "../projects/schema";
import { proposals } from "../proposals/schema";
import { surveys } from "../work/schema";
import { leads } from "./schema";
import { leadsService } from "./service";

/** Lead → customer (plus its first project), atomically. Safe to repeat: returns the existing customer. */
export async function convertLead(actor: Actor, leadId: string): Promise<{ customerId: string }> {
  assertCan(actor, "leads", "update");
  assertCan(actor, "customers", "create");
  const lead = await leadsService.find(actor, leadId);

  return getDb().transaction(async (tx) => {
    // Row lock so two concurrent conversions cannot both create a customer.
    await tx.select({ id: leads.id }).from(leads).where(eq(leads.id, lead.id)).for("update");
    const [existing] = await tx.select({ id: customers.id }).from(customers).where(eq(customers.originalLeadId, lead.id));
    if (existing) return { customerId: existing.id };

    const { name, email, phone, address, city, state, tenantId } = lead;
    const [created] = await tx
      .insert(customers)
      .values({ name, email, phone, address, city, state, tenantId, assignedTo: lead.assignedTo ?? actor.userId, originalLeadId: lead.id })
      .returning({ id: customers.id });
    const customerId = created!.id;

    // SSOT: prefer accepted proposal → latest proposal → verified survey → lead estimate.
    const leadProposals = await tx
      .select()
      .from(proposals)
      .where(and(eq(proposals.tenantId, tenantId), eq(proposals.entityType, "lead"), eq(proposals.entityId, lead.id)))
      .orderBy(desc(proposals.updatedAt));
    const chosenProposal = leadProposals.find((p) => p.status === "accepted") ?? leadProposals[0];
    const [latestSurvey] = await tx
      .select({ recommendedKw: surveys.recommendedKw, sanctionedLoad: surveys.sanctionedLoad })
      .from(surveys)
      .where(and(eq(surveys.tenantId, tenantId), eq(surveys.entityType, "lead"), eq(surveys.entityId, lead.id)))
      .orderBy(desc(surveys.createdAt))
      .limit(1);

    const systemSize = chosenProposal
      ? `${chosenProposal.config.pricing.capacityKW}kW`
      : latestSurvey?.recommendedKw
        ? `${latestSurvey.recommendedKw}kW`
        : lead.systemSize;
    const contractValue = chosenProposal ? chosenProposal.grandTotal : lead.estimatedValue;
    const rawLoad = Number.parseFloat(latestSurvey?.sanctionedLoad ?? lead.sanctionedLoad ?? "");

    const [project] = await tx
      .insert(projects)
      .values({
        tenantId,
        customerId,
        name: `${name} - Solar Project`,
        systemSize,
        contractValue,
        systemType: lead.gridType,
        discomName: lead.discom,
        consumerNumber: lead.consumerNumber,
        sanctionedLoad: Number.isFinite(rawLoad) ? rawLoad : null,
        assignedTo: lead.assignedTo ?? actor.userId,
      })
      .returning({ id: projects.id });
    await activityService.log(actor, { entityType: "project", entityId: project!.id, kind: "created", body: "Started from lead conversion" }, tx);

    // History, surveys, files and proposals follow the person.
    for (const table of [activities, surveys, files, proposals]) {
      const t = table as typeof activities;
      await tx
        .update(t)
        .set({ entityType: "customer", entityId: customerId })
        .where(and(eq(t.tenantId, tenantId), eq(t.entityType, "lead"), eq(t.entityId, lead.id)));
    }
    await tx.update(leads).set({ isConverted: true, status: "won" }).where(eq(leads.id, lead.id));
    await activityService.log(actor, { entityType: "customer", entityId: customerId, kind: "converted", body: "Converted from lead" }, tx);

    return { customerId };
  });
}
