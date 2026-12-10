import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { brandingFlags } from "@/modules/tenants/branding";
import { companySchema, getCompany, saveCompany } from "@/modules/tenants/company";

export const GET = route(async () => {
  const { tenantId } = await getActor();
  return { ...(await getCompany(tenantId)), branding: await brandingFlags(tenantId) };
});
export const PUT = route(async (req) => saveCompany(await getActor(), await parseBody(req, companySchema)));
