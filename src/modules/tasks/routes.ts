import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { simpleRoutes } from "@/core/crud/simple-routes";
import { tasksService } from "./service";
import { createTaskSchema, tasksListQuerySchema, updateTaskSchema } from "./validators";

export const tasksRoutes = {
  ...simpleRoutes(tasksService, { query: tasksListQuerySchema, create: createTaskSchema, update: updateTaskSchema }),
  summary: { GET: route(async () => tasksService.summary(await getActor())) },
};
