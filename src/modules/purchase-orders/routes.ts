import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { receiveGoods } from "./receive";
import { purchaseOrdersService as svc } from "./service";
import { createPoSchema, poListQuerySchema, receiveSchema, updatePoSchema } from "./validators";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (ctx: Ctx) => (await ctx.params).id;

export const purchaseOrdersRoutes = {
  collection: {
    GET: route(async (req) => svc.list(await getActor(), parseQuery(req, poListQuerySchema))),
    POST: route(async (req) => svc.create(await getActor(), await parseBody(req, createPoSchema))),
  },
  item: {
    GET: route<Ctx>(async (_req, ctx) => svc.get(await getActor(), await idOf(ctx))),
    PATCH: route<Ctx>(async (req, ctx) => svc.update(await getActor(), await idOf(ctx), await parseBody(req, updatePoSchema))),
    DELETE: route<Ctx>(async (_req, ctx) => svc.remove(await getActor(), await idOf(ctx))),
  },
  issue: { POST: route<Ctx>(async (_req, ctx) => svc.issue(await getActor(), await idOf(ctx))) },
  cancel: { POST: route<Ctx>(async (_req, ctx) => svc.cancel(await getActor(), await idOf(ctx))) },
  receive: { POST: route<Ctx>(async (req, ctx) => receiveGoods(await getActor(), await idOf(ctx), await parseBody(req, receiveSchema))) },
};
