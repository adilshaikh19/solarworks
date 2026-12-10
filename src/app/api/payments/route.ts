import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { listAllPayments, paymentsListQuerySchema } from "@/modules/invoices/payments-list";

export const GET = route(async (req) => listAllPayments(await getActor(), parseQuery(req, paymentsListQuerySchema)));
