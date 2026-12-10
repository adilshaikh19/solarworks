import { route } from "@/core/api/handler";
import { parseBody, parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { mastersService } from "@/modules/masters/service";
import { createMasterSchema, listMastersQuerySchema } from "@/modules/masters/validators";

export const GET = route(async (req) => {
  const actor = await getActor();
  const query = parseQuery(req, listMastersQuerySchema);
  return mastersService.list(actor, query);
});

export const POST = route(async (req) => {
  const actor = await getActor();
  const input = await parseBody(req, createMasterSchema);
  return { status: 201, data: await mastersService.create(actor, input) };
});
