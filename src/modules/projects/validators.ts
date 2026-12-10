import { z } from "zod";
import { optionalText, recordListQuerySchema } from "../contacts/validators";
import { NET_METERING_STATUSES, PROJECT_STATUSES } from "./constants";

const choice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.literal(""), z.enum(values)]).transform((v) => v || null).nullable().optional();
const amount = z.coerce.number().min(0).max(1e11);
const whole = z.coerce.number().int().min(0).max(1e6);
const date = z.union([z.literal(""), z.iso.date()]).transform((v) => v || null).nullable().optional();

// No `.default()`: the update schema is `.partial()` of this one.
export const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Enter a project name").max(160),
  customerId: z.uuid(),
  assignedTo: z.uuid().optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  systemSize: optionalText(30),
  contractValue: amount.optional(),
  moduleType: optionalText(60),
  startDate: date,
  endDate: date,
  systemType: optionalText(60),
  panelBrand: optionalText(80),
  panelWattage: whole.optional(),
  totalPanels: whole.optional(),
  inverterBrand: optionalText(80),
  inverterCapacity: amount.optional(),
  discomName: optionalText(80),
  consumerNumber: optionalText(40),
  sanctionedLoad: amount.optional(),
  netMeteringStatus: choice(NET_METERING_STATUSES),
});

export const updateProjectSchema = createProjectSchema.omit({ customerId: true }).partial();

export const projectsListQuerySchema = recordListQuerySchema.extend({
  status: z.enum(PROJECT_STATUSES).optional(),
  customerId: z.uuid().optional(),
});

export type ProjectsListQuery = z.infer<typeof projectsListQuerySchema>;
