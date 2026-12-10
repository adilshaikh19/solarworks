import { NextResponse } from "next/server";
import { route } from "@/core/api/handler";
import { captureLead } from "@/modules/leads/capture";

// A website on another domain posts here, so CORS is open. The API key is what protects it.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-API-Key" };

export const OPTIONS = () => new NextResponse(null, { status: 204, headers: CORS });

export const POST = route(async (req) => {
  const result = await captureLead(req.headers.get("x-api-key"), await req.json().catch(() => null));
  return NextResponse.json({ data: result }, { headers: CORS });
});
