import { parseBody } from "@/core/api/parse";
import { route } from "@/core/api/handler";
import { registerSchema, registerTenant } from "@/modules/tenants/service";

export const POST = route(async (req) => registerTenant(await parseBody(req, registerSchema)));
