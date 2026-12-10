import { and, eq, ne } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { errors } from "@/core/errors";
import { createRecordService } from "../contacts/record-service";
import { inList } from "../contacts/validators";
import { leads } from "./schema";
import type { LeadsListQuery } from "./validators";

export const leadsRepo = createRepository(leads, {
  searchColumns: [leads.name, leads.email, leads.phone, leads.city],
  sortable: { name: leads.name, estimatedValue: leads.estimatedValue, createdAt: leads.createdAt, updatedAt: leads.updatedAt },
  defaultSort: leads.updatedAt,
});

export const leadsService = createRecordService({
  resource: "leads",
  entity: "lead",
  label: "Lead",
  repo: leadsRepo,
  seesAll: (role) => role === "admin" || role === "sales_manager",
  // Converted leads live on as customers; archived ones only show when asked for.
  filter: (q: LeadsListQuery) =>
    and(
      eq(leads.isConverted, false),
      q.status?.length ? inList(leads.status, q.status) : ne(leads.status, "archived"),
      inList(leads.priority, q.priority),
      inList(leads.source, q.source),
    ),
  assertEditable: (lead) => {
    if (lead.isConverted) throw errors.conflict("This lead was already converted to a customer");
  },
});
