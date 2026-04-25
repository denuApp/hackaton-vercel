import { start } from "workflow/api";
import { runLeadHunterAgent } from "@/workflows/lead-hunter-agent";
import { NextResponse } from "next/server";
import type { OnboardingConfig } from "@/lib/types";

export async function POST(request: Request) {
  const { config } = (await request.json()) as {
    config: OnboardingConfig;
  };

  if (!config || !config.positions || config.positions.length === 0) {
    return NextResponse.json(
      { error: "Valid configuration with at least one position is required" },
      { status: 400 }
    );
  }

  if (!config.countries || config.countries.length === 0) {
    return NextResponse.json(
      { error: "At least one country is required" },
      { status: 400 }
    );
  }

  if (!config.institutionTypes || config.institutionTypes.length === 0) {
    return NextResponse.json(
      { error: "At least one institution type is required" },
      { status: 400 }
    );
  }

  const run = await start(runLeadHunterAgent, [config]);

  return NextResponse.json({
    message: "LeadHunter EDU agent started",
    runId: run.id,
  });
}
