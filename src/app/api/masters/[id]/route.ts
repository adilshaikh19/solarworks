import { route } from "@/core/api/handler";
import { parseBody } from "@/core/api/parse";
import { getActor } from "@/core/auth/actor";
import { mastersService } from "@/modules/masters/service";
import { updateMasterSchema } from "@/modules/masters/validators";

type Params = { params: Promise<{ id: string }> };

export const PATCH = route<Params>(async (req, ctx) => {
  const actor = await getActor();
  const { id } = await ctx.params;
  const input = await parseBody(req, updateMasterSchema);
  return mastersService.update(actor, id, input);
});
