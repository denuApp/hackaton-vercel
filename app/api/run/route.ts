import { start } from "workflow/api";
import { runOutboundAgent } from "@/workflows/outbound-agent";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { companyName } = await request.json();

  if (!companyName || typeof companyName !== "string") {
    return NextResponse.json(
      { error: "companyName is required" },
      { status: 400 },
    );
  }

  const run = await start(runOutboundAgent, [companyName]);

  return NextResponse.json({
    message: "Outbound agent workflow started",
    runId: run.id,
  });
}
