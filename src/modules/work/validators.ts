import { z } from "zod";
import { ENTITY_TYPES } from "../activity/constants";
import { optionalText } from "../contacts/validators";
import { FEASIBILITY_STATUSES, SURVEY_STATUSES } from "./constants";

/** Blank input clears the column. */
const blankable = <S extends z.ZodType>(schema: S) =>
  z.union([z.literal("").transform(() => null), schema]).nullable().optional();
const decimal = blankable(z.coerce.number().min(0).max(1e9));

export const parentSchema = z.object({ entityType: z.enum(ENTITY_TYPES), entityId: z.uuid() });
export type Parent = z.infer<typeof parentSchema>;

export const surveySchema = z.object({
  assignedTo: z.uuid().optional(),
  status: z.enum(SURVEY_STATUSES).optional(),
  scheduledDate: blankable(z.iso.date()),
  siteAddress: optionalText(300),
  latitude: blankable(z.coerce.number().min(-90).max(90)),
  longitude: blankable(z.coerce.number().min(-180).max(180)),
  roofType: optionalText(60),
  roofMaterial: optionalText(),
  roofDimensions: optionalText(),
  shadowFreeArea: decimal,
  panelOrientation: optionalText(),
  shadingNotes: optionalText(2000),
  electricityConsumption: optionalText(),
  sanctionedLoad: optionalText(40),
  meterType: optionalText(),
  inverterLocation: optionalText(),
  cableRunMeters: decimal,
  earthingSpot: optionalText(120),
  recommendedKw: decimal,
  feasibilityStatus: z.enum(FEASIBILITY_STATUSES).optional(),
  engineerNotes: optionalText(2000),
});
