import { z } from "zod";
import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { errors } from "@/core/errors";
import { addDatasheet } from "@/modules/proposals/datasheets";

type Ctx = { params: Promise<{ id: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw errors.badRequest("Choose a file");
  return addDatasheet(await getActor(), z.uuid().parse((await ctx.params).id), file, String(form?.get("componentType") ?? ""));
});
