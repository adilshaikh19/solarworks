import { simpleRoutes } from "@/core/crud/simple-routes";
import { installationsService } from "./service";
import { createInstallationSchema, installationsListQuerySchema, updateInstallationSchema } from "./validators";

export const installationsRoutes = simpleRoutes(installationsService, {
  query: installationsListQuerySchema, create: createInstallationSchema, update: updateInstallationSchema,
});
