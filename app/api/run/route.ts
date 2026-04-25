import { start } from "workflow/api";
import { runLeadHunterAgent } from "@/workflows/lead-hunter-agent";
import { NextResponse } from "next/server";
import type { OnboardingConfig } from "@/lib/types";

export async function POST(request: Request) {
  const { institutions, config } = (await request.json()) as {
    institutions: string[];
    config: OnboardingConfig;
  };

  if (!institutions || !Array.isArray(institutions) || institutions.length === 0) {
    return NextResponse.json(
      { error: "Se requiere al menos una institución" },
      { status: 400 }
    );
  }

  if (!config || !config.positions || config.positions.length === 0) {
    return NextResponse.json(
      { error: "Se requiere configuración válida" },
      { status: 400 }
    );
  }

  const run = await start(runLeadHunterAgent, [institutions, config]);

  return NextResponse.json({
    message: "LeadHunter EDU agent started",
    runId: run.id,
  });
}
