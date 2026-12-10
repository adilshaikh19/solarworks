import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { convertLead } from "@/modules/leads/convert";

type Ctx = { params: Promise<{ id: string }> };

export const POST = route<Ctx>(async (_req, { params }) => convertLead(await getActor(), (await params).id));
