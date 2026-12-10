import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { boqService as svc } from "./service";
import { boqListQuerySchema, boqPoSchema, createBoqSchema, updateBoqSchema } from "./validators";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (ctx: Ctx) => (await ctx.params).id;

export const boqRoutes = {
  collection: {
    GET: route(async (req) => svc.list(await getActor(), parseQuery(req, boqListQuerySchema))),
    POST: route(async (req) => svc.create(await getActor(), await parseBody(req, createBoqSchema))),
  },
  item: {
    GET: route<Ctx>(async (_req, ctx) => svc.get(await getActor(), await idOf(ctx))),
    PATCH: route<Ctx>(async (req, ctx) => svc.update(await getActor(), await idOf(ctx), await parseBody(req, updateBoqSchema))),
    DELETE: route<Ctx>(async (_req, ctx) => svc.remove(await getActor(), await idOf(ctx))),
  },
  advance: { POST: route<Ctx>(async (_req, ctx) => svc.advance(await getActor(), await idOf(ctx))) },
  revise: { POST: route<Ctx>(async (_req, ctx) => svc.revise(await getActor(), await idOf(ctx))) },
  createPo: { POST: route<Ctx>(async (req, ctx) => svc.createPo(await getActor(), await idOf(ctx), await parseBody(req, boqPoSchema))) },
};
