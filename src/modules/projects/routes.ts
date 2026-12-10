import { recordRoutes } from "../contacts/routes";
import { projectsService } from "./service";
import { createProjectSchema, projectsListQuerySchema, updateProjectSchema } from "./validators";

export const projectsRoutes = recordRoutes(projectsService, {
  query: projectsListQuerySchema,
  create: createProjectSchema,
  update: updateProjectSchema,
});
