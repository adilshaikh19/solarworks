import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { listAllProposals, proposalsAllQuerySchema } from "@/modules/proposals/list";

export const GET = route(async (req) => listAllProposals(await getActor(), parseQuery(req, proposalsAllQuerySchema)));
