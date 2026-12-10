import { route } from "@/core/api/handler";
import { getActor } from "@/core/auth/actor";
import { dashboardStats } from "@/modules/dashboard/stats";

export const GET = route(async () => dashboardStats(await getActor()));
