import { route } from "@/core/api/handler";
import { parseQuery } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { listVaultFiles, vaultQuerySchema } from "@/modules/files/vault";

export const GET = route(async (req) => listVaultFiles(await getActor(), parseQuery(req, vaultQuerySchema)));
