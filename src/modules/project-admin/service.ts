import { and, desc, eq, or } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activityService } from "../activity/service";
import { customers } from "../customers/schema";
import { inventoryItems, stockMovements } from "../inventory/schema";
import { applyMove } from "../inventory/stock";
import { leads } from "../leads/schema";
import { projectsService } from "../projects/service";
import { proposals } from "../proposals/schema";
import { insuranceSchema, loanSchema, SECTIONS, subsidySchema, type IssueMaterialInput, type ProjectAdmin, type Section } from "./validators";
import { projectAdmin } from "./schema";

const EMPTY: ProjectAdmin = { insurance: insuranceSchema.parse({}), loan: loanSchema.parse({}), subsidy: subsidySchema.parse({}) };

export type AdminSource = {
  subsidyFrom: "proposal" | "lead" | null;
  subsidyApplicable: boolean;
  expectedSubsidy: number;
  subsidyScheme: string;
  contractValue: number;
  netAfterSubsidy: number;
};

async function deriveSource(tenantId: string, customerId: string, contractValue: number): Promise<AdminSource> {
  const db = getDb();
  const [customer] = await db.select({ originalLeadId: customers.originalLeadId }).from(customers).where(and(eq(customers.tenantId, tenantId), eq(customers.id, customerId)));
  const leadId = customer?.originalLeadId;
  const [lead] = leadId ? await db.select({ subsidyRequired: leads.subsidyRequired }).from(leads).where(and(eq(leads.tenantId, tenantId), eq(leads.id, leadId))) : [];
  const entityFilter = leadId
    ? or(and(eq(proposals.entityType, "customer"), eq(proposals.entityId, customerId)), and(eq(proposals.entityType, "lead"), eq(proposals.entityId, leadId)))
    : and(eq(proposals.entityType, "customer"), eq(proposals.entityId, customerId));
  const propRows = await db.select({ status: proposals.status, config: proposals.config }).from(proposals).where(and(eq(proposals.tenantId, tenantId), entityFilter)).orderBy(desc(proposals.updatedAt)).limit(5);
  const prop = propRows.find((p) => p.status === "accepted") ?? propRows[0];
  const p = prop?.config?.pricing;
  const expectedSubsidy = p ? Math.round(((p.centralSubsidy ?? 0) + (p.stateSubsidy ?? 0) + (p.msmeSubsidyAmount ?? 0)) * 100) / 100 : 0;
  const subsidyApplicable = expectedSubsidy > 0 || lead?.subsidyRequired === true;
  const subsidyScheme = (p?.centralSubsidy ?? 0) > 0 ? "PM Surya Ghar" : "";
  return {
    subsidyFrom: prop ? "proposal" : lead ? "lead" : null,
    subsidyApplicable,
    expectedSubsidy,
    subsidyScheme,
    contractValue,
    netAfterSubsidy: Math.max(0, Math.round((contractValue - expectedSubsidy) * 100) / 100),
  };
}

export const projectAdminService = {
  async get(actor: Actor, projectId: string): Promise<ProjectAdmin & { source: AdminSource }> {
    assertCan(actor, "projects", "read");
    const project = await projectsService.find(actor, projectId);
    const db = getDb();
    const [[row], source] = await Promise.all([
      db.select().from(projectAdmin).where(and(eq(projectAdmin.tenantId, actor.tenantId), eq(projectAdmin.projectId, projectId))),
      deriveSource(actor.tenantId, project.customerId, project.contractValue),
    ]);
    const subsidy = row?.subsidy ?? {
      ...EMPTY.subsidy,
      applicable: source.subsidyApplicable,
      expectedAmount: source.expectedSubsidy,
      scheme: source.subsidyScheme,
    };
    const loan = row?.loan ?? { ...EMPTY.loan, amount: source.netAfterSubsidy };
    return { insurance: row?.insurance ?? EMPTY.insurance, loan, subsidy, source };
  },

  /** Replace one section (insurance, loan or subsidy) after validating it. */
  async save(actor: Actor, projectId: string, section: Section, values: unknown) {
    assertCan(actor, "projects", "update");
    await projectsService.find(actor, projectId);
    const clean = SECTIONS[section].parse(values);
    await getDb().insert(projectAdmin).values({ tenantId: actor.tenantId, projectId, [section]: clean }).onConflictDoUpdate({ target: projectAdmin.projectId, set: { [section]: clean } });
    await activityService.log(actor, { entityType: "project", entityId: projectId, kind: "updated", body: `Project ${section} details updated` });
    return this.get(actor, projectId);
  },

  /** Stock used on a project, newest first, with the item name and cost. */
  async materials(actor: Actor, projectId: string) {
    assertCan(actor, "projects", "read");
    await projectsService.find(actor, projectId);
    return getDb()
      .select({ id: stockMovements.id, itemId: stockMovements.itemId, name: inventoryItems.name, sku: inventoryItems.sku, unit: inventoryItems.unit, quantity: stockMovements.quantity, unitCost: stockMovements.unitCost, reason: stockMovements.reason, createdAt: stockMovements.createdAt })
      .from(stockMovements)
      .innerJoin(inventoryItems, eq(inventoryItems.id, stockMovements.itemId))
      .where(and(eq(stockMovements.tenantId, actor.tenantId), eq(stockMovements.referenceType, "project"), eq(stockMovements.referenceId, projectId), eq(stockMovements.type, "out")))
      .orderBy(desc(stockMovements.createdAt));
  },

  /** Takes stock out of the warehouse for this project. Needs inventory write access. */
  async issue(actor: Actor, projectId: string, input: IssueMaterialInput) {
    assertCan(actor, "inventory", "update");
    const project = await projectsService.find(actor, projectId);
    const move = await getDb().transaction((tx) => applyMove(tx, actor, input.itemId, { type: "out", quantity: input.quantity, unitCost: input.unitCost, reason: input.notes || `Issued to ${project.name}`, referenceType: "project", referenceId: projectId }));
    await activityService.log(actor, { entityType: "project", entityId: projectId, kind: "updated", body: `${input.quantity} ${move.item.unit} of ${move.item.name} issued` });
    return move.movement;
  },
};
