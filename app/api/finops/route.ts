import { NextRequest } from "next/server";

import { buildFinopsTimeline } from "@/lib/finops";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      config = {},
      mock = false,
    }: {
      config?: Record<string, unknown>;
      mock?: boolean;
    } = body || {};

    const { timeline, summary, ai } = await buildFinopsTimeline({ config, mock });

    return new Response(
      JSON.stringify({ timeline, summary, aiSummary: ai }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message || "Unknown error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}


