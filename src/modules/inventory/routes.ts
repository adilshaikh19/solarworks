import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { simpleRoutes } from "@/core/crud/simple-routes";
import { inventoryService } from "./service";
import { createItemSchema, itemsListQuerySchema, movementSchema, updateItemSchema } from "./validators";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (ctx: Ctx) => (await ctx.params).id;

export const inventoryRoutes = {
  ...simpleRoutes(inventoryService, { query: itemsListQuerySchema, create: createItemSchema, update: updateItemSchema }),
  summary: { GET: route(async () => inventoryService.summary(await getActor())) },
  movements: {
    GET: route<Ctx>(async (_req, ctx) => inventoryService.movements(await getActor(), await idOf(ctx))),
    POST: route<Ctx>(async (req, ctx) => inventoryService.move(await getActor(), await idOf(ctx), await parseBody(req, movementSchema))),
  },
};
