import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { invoiceSummary } from "./summary";
import { paymentsService } from "./payments-service";
import { invoicesService } from "./service";
import { createInvoiceSchema, invoicesListQuerySchema, paymentSchema, updateInvoiceSchema } from "./validators";

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (ctx: Ctx) => (await ctx.params).id;

export const invoicesRoutes = {
  collection: {
    GET: route(async (req) => invoicesService.list(await getActor(), parseQuery(req, invoicesListQuerySchema))),
    POST: route(async (req) => invoicesService.create(await getActor(), await parseBody(req, createInvoiceSchema))),
  },
  item: {
    GET: route<Ctx>(async (_req, ctx) => invoicesService.get(await getActor(), await idOf(ctx))),
    PATCH: route<Ctx>(async (req, ctx) => invoicesService.update(await getActor(), await idOf(ctx), await parseBody(req, updateInvoiceSchema))),
    DELETE: route<Ctx>(async (_req, ctx) => invoicesService.remove(await getActor(), await idOf(ctx))),
  },
  summary: { GET: route(async () => invoiceSummary(await getActor())) },
  issue: { POST: route<Ctx>(async (_req, ctx) => invoicesService.issue(await getActor(), await idOf(ctx))) },
  void: { POST: route<Ctx>(async (_req, ctx) => invoicesService.void(await getActor(), await idOf(ctx))) },
  payments: {
    GET: route<Ctx>(async (_req, ctx) => paymentsService.forInvoice(await getActor(), await idOf(ctx))),
    POST: route<Ctx>(async (req, ctx) => paymentsService.record(await getActor(), await idOf(ctx), await parseBody(req, paymentSchema))),
  },
};
