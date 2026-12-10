import type { z } from "zod";
import { csvResponse } from "../api/csv";
import { route } from "../api/handler";
import { parseBody, parseQuery } from "../api/parse";
import { getActor } from "../auth/actor";
import type { Actor } from "../rbac/roles";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (ctx: Ctx) => (await ctx.params).id;

type Service<Q, C, U> = {
  list(actor: Actor, query: Q): Promise<unknown>;
  create(actor: Actor, input: C): Promise<unknown>;
  get(actor: Actor, id: string): Promise<unknown>;
  update(actor: Actor, id: string, input: U): Promise<unknown>;
  deactivate(actor: Actor, id: string): Promise<unknown>;
};

/** Collection + item route handlers of a catalog module. */
export function simpleRoutes<Q, C, U>(service: Service<Q, C, U>, schemas: { query: z.ZodType<Q>; create: z.ZodType<C>; update: z.ZodType<U> }) {
  return {
    collection: {
      GET: route(async (req) => {
        const actor = await getActor();
        const query = parseQuery(req, schemas.query) as { format?: string };
        if (query.format !== "csv") return service.list(actor, query as Q);
        return csvResponse(new URL(req.url).pathname.split("/").pop() ?? "export", (page) => service.list(actor, { ...query, page, pageSize: 100 } as Q) as never);
      }),
      POST: route(async (req) => service.create(await getActor(), await parseBody(req, schemas.create))),
    },
    item: {
      GET: route<Ctx>(async (_req, ctx) => service.get(await getActor(), await idOf(ctx))),
      PATCH: route<Ctx>(async (req, ctx) => service.update(await getActor(), await idOf(ctx), await parseBody(req, schemas.update))),
      DELETE: route<Ctx>(async (_req, ctx) => service.deactivate(await getActor(), await idOf(ctx))),
    },
  };
}
