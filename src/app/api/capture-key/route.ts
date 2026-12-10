import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { captureKeyConfigured, rotateCaptureKey } from "@/modules/leads/capture";

export const GET = route(async () => captureKeyConfigured(await getActor()));
export const POST = route(async () => rotateCaptureKey(await getActor()));
