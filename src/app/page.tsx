import { redirect } from "next/navigation";
import { getActorAndLicense } from "@/core/auth/actor";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  redirect((await getActorAndLicense().catch(() => null)) ? "/dashboard" : "/login");
}
