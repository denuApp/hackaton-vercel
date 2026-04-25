"use client";

import { useState } from "react";
import { OnboardingForm } from "@/components/onboarding-form";
import { ResultsDisplay } from "@/components/results-display";
import type { OnboardingConfig } from "@/lib/types";
import { GraduationCap, Settings, RotateCcw, Play } from "lucide-react";

type AppState = "onboarding" | "ready" | "results";

export default function Home() {
  const [state, setState] = useState<AppState>("onboarding");
  const [config, setConfig] = useState<OnboardingConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [runId, setRunId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [streamContent, setStreamContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleOnboardingComplete = (newConfig: OnboardingConfig) => {
    setConfig(newConfig);
    setState("ready");
  };

  const handleStartSearch = async () => {
    if (!config) return;

    setLoading(true);
    setError(null);
    setRunId(null);
    setStreamContent("");
    setState("results");
    setStreaming(true);

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to start search");
      }

      setRunId(json.runId);
      setStreamContent(
        `Workflow started successfully.\n\nRun ID: ${json.runId}\n\nThe agent is discovering educational institutions and their decision-makers:\n\nTarget positions: ${config.positions.join(", ")}\nCountries: ${config.countries.join(", ")}\nInstitution types: ${config.institutionTypes.join(", ")}\n\nYou can inspect the progress with:\nnpx workflow web ${json.runId}`
      );
      setStreaming(false);
    } catch (err) {
      setError((err as Error).message);
      setStreaming(false);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setState("onboarding");
    setConfig(null);
    setRunId(null);
    setStreamContent("");
    setError(null);
  };

  const handleEditConfig = () => {
    setState("onboarding");
  };

  const positionLabels: Record<string, string> = {
    director: "Director/Principal",
    rector: "Rector/President",
    academic_coordinator: "Academic Coordinator",
    it_head: "IT Director",
    admin_head: "Administrative Director",
  };

  const institutionTypeLabels: Record<string, string> = {
    k12: "K-12 Schools",
    university: "Universities",
    technical: "Technical Institutes",
    language: "Language Schools",
    online: "Online Platforms",
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      <header className="w-full border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900">
              <GraduationCap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                LeadHunter EDU
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                AI-powered lead discovery for educational institutions
              </p>
            </div>
          </div>

          {state !== "onboarding" && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleEditConfig}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <Settings className="h-4 w-4" />
                Settings
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-8 py-12 px-6">
        {state === "onboarding" && (
          <div className="w-full">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100 mb-2">
                Configure Your Search
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto text-balance">
                Tell the agent what type of institutions and decision-makers you
                want to find in Latin America
              </p>
            </div>
            <OnboardingForm onComplete={handleOnboardingComplete} />
          </div>
        )}

        {state === "ready" && config && (
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100 mb-2">
                Ready to Search
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto text-balance">
                The agent will automatically discover institutions and find
                decision-makers based on your configuration
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
                Search Configuration
              </h3>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Countries
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {config.countries.map((country) => (
                      <span
                        key={country}
                        className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                      >
                        {country}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Institution Types
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {config.institutionTypes.map((type) => (
                      <span
                        key={type}
                        className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {institutionTypeLabels[type] || type}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Target Positions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {config.positions.map((position) => (
                      <span
                        key={position}
                        className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {positionLabels[position] || position}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Data Priorities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {config.dataPriorities.map((priority) => (
                      <span
                        key={priority}
                        className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={handleStartSearch}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Starting Agent...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Start Research
                    </>
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  The agent will discover institutions and find decision-makers
                  automatically
                </p>
              </div>
            </div>
          </div>
        )}

        {state === "results" && (
          <div className="w-full">
            {error ? (
              <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
                <p className="font-medium">Error</p>
                <p>{error}</p>
              </div>
            ) : (
              <ResultsDisplay
                runId={runId}
                streaming={streaming}
                streamContent={streamContent}
              />
            )}

            <div className="mt-8 flex justify-center gap-4">
              <button
                onClick={() => setState("ready")}
                className="rounded-full border border-zinc-300 px-6 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Run Again
              </button>
              <button
                onClick={handleEditConfig}
                className="rounded-full border border-zinc-300 px-6 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Change Configuration
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="max-w-4xl mx-auto px-6 py-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
          LeadHunter EDU - AI agent for discovering decision-makers at
          educational institutions
        </div>
      </footer>
    </div>
  );
}
