import { date, doublePrecision, index, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { entityType } from "../activity/schema";
import { users } from "../users/schema";
import { SURVEY_STATUSES } from "./constants";

export const surveyStatus = pgEnum("survey_status", SURVEY_STATUSES);

/** Columns of any piece of work attached to a lead or customer. */
const workColumns = () => ({
  id: idColumn(),
  tenantId: tenantColumn(),
  entityType: entityType("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  ...timestamps(),
});

export const surveys = pgTable(
  "surveys",
  {
    ...workColumns(),
    status: surveyStatus("status").notNull().default("scheduled"),
    scheduledDate: date("scheduled_date"),
    siteAddress: text("site_address"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    roofType: text("roof_type"),
    roofMaterial: text("roof_material"),
    roofDimensions: text("roof_dimensions"),
    shadowFreeArea: doublePrecision("shadow_free_area"),
    panelOrientation: text("panel_orientation"),
    shadingNotes: text("shading_notes"),
    electricityConsumption: text("electricity_consumption"),
    sanctionedLoad: text("sanctioned_load"),
    meterType: text("meter_type"),
    inverterLocation: text("inverter_location"),
    cableRunMeters: doublePrecision("cable_run_meters"),
    earthingSpot: text("earthing_spot"),
    recommendedKw: doublePrecision("recommended_kw"),
    feasibilityStatus: text("feasibility_status").notNull().default("pending"),
    engineerNotes: text("engineer_notes"),
  },
  (t) => [index("surveys_entity_idx").on(t.tenantId, t.entityType, t.entityId)],
);
