import { simpleRoutes } from "@/core/crud/simple-routes";
import { serviceRequestsService } from "./service";
import { createServiceRequestSchema, serviceListQuerySchema, updateServiceRequestSchema } from "./validators";

export const serviceRequestsRoutes = simpleRoutes(serviceRequestsService, {
  query: serviceListQuerySchema, create: createServiceRequestSchema, update: updateServiceRequestSchema,
});
