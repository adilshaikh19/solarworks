import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { listLoans, loansListQuerySchema } from "@/modules/project-admin/loans-list";

export const GET = route(async (req) => listLoans(await getActor(), parseQuery(req, loansListQuerySchema)));
