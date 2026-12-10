import { date, index, integer, numeric, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { idColumn, timestamps } from "../../core/db/columns";
import { tenantColumn } from "../../core/db/tenant-column";
import { customers } from "../customers/schema";
import { users } from "../users/schema";
import { PROJECT_STATUSES } from "./constants";

export const projectStatus = pgEnum("project_status", PROJECT_STATUSES);

const number = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" });

export const projects = pgTable(
  "projects",
  {
    id: idColumn(),
    tenantId: tenantColumn(),
    name: text("name").notNull(),
    customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }),
    /** The project manager. Named like the other record modules so the shared services work. */
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    status: projectStatus("status").notNull().default("planning"),
    systemSize: text("system_size"),
    contractValue: number("contract_value").notNull().default(0),
    moduleType: text("module_type"),
    startDate: date("start_date"),
    endDate: date("end_date"),
    // Technical
    systemType: text("system_type"),
    panelBrand: text("panel_brand"),
    panelWattage: integer("panel_wattage"),
    totalPanels: integer("total_panels"),
    inverterBrand: text("inverter_brand"),
    inverterCapacity: number("inverter_capacity"),
    // Grid
    discomName: text("discom_name"),
    consumerNumber: text("consumer_number"),
    sanctionedLoad: number("sanctioned_load"),
    netMeteringStatus: text("net_metering_status"),
    ...timestamps(),
  },
  (t) => [index("projects_tenant_status_idx").on(t.tenantId, t.status), index("projects_customer_idx").on(t.customerId)],
);
