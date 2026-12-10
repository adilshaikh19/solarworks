import { z } from "zod";
import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { errors } from "@/core/errors";
import { BRANDING_KINDS, loadBranding, removeBranding, saveBranding } from "@/modules/tenants/branding";

type Ctx = { params: Promise<{ kind: string }> };
const kindOf = async ({ params }: Ctx) => z.enum(BRANDING_KINDS).parse((await params).kind);

export const GET = route<Ctx>(async (_req, ctx) => {
  const actor = await getActor();
  const image = await loadBranding(actor.tenantId, await kindOf(ctx));
  if (!image?.bytes) throw errors.notFound("Not uploaded");
  return new Response(new Uint8Array(image.bytes), {
    headers: { "Content-Type": image.mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=60" },
  });
});

export const POST = route<Ctx>(async (req, ctx) => {
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) throw errors.badRequest("Choose an image");
  return saveBranding(await getActor(), await kindOf(ctx), file);
});

export const DELETE = route<Ctx>(async (_req, ctx) => removeBranding(await getActor(), await kindOf(ctx)));

