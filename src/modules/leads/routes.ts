import { recordRoutes } from "../contacts/routes";
import { leadsService } from "./service";
import { createLeadSchema, leadsListQuerySchema, updateLeadSchema } from "./validators";

export const leadsRoutes = recordRoutes(leadsService, {
  query: leadsListQuerySchema,
  create: createLeadSchema,
  update: updateLeadSchema,
});
