import { date, index, jsonb, numeric, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { entityType } from "../activity/schema";
import { users } from "../users/schema";
import { PROPOSAL_STATUSES } from "./constants";
import type { ProposalConfig } from "./validators";

export const proposalStatus = pgEnum("proposal_status", PROPOSAL_STATUSES);

export const proposals = pgTable(
  "proposals",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    entityType: entityType("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    status: proposalStatus("status").notNull().default("draft"),
    version: text("version").notNull().default("v1.0"),
    validUntil: date("valid_until"),
    /** Computed by `calculate()` on every save; kept as a column for lists and reports. */
    grandTotal: numeric("grand_total", { precision: 14, scale: 2, mode: "number" }).notNull().default(0),
    /** Document content (pricing inputs, BOM, terms, sections). Validated by Zod before writing. */
    config: jsonb("config").$type<ProposalConfig>().notNull(),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps(),
  },
  (t) => [index("proposals_entity_idx").on(t.tenantId, t.entityType, t.entityId)],
);
