"use client";

import { useState } from "react";
import { OnboardingForm } from "@/components/onboarding-form";
import { InstitutionsInput } from "@/components/institutions-input";
import { ResultsDisplay } from "@/components/results-display";
import type { OnboardingConfig } from "@/lib/types";
import { GraduationCap, Settings, RotateCcw } from "lucide-react";

type AppState = "onboarding" | "input" | "results";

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
    setState("input");
  };

  const handleSearch = async (institutions: string[]) => {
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
        body: JSON.stringify({ institutions, config }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Error al iniciar la búsqueda");
      }

      setRunId(json.runId);
      setStreamContent(
        `Workflow iniciado correctamente.\n\nRun ID: ${json.runId}\n\nEl agente está buscando decisores en:\n${institutions.map((i) => `• ${i}`).join("\n")}\n\nPosiciones objetivo: ${config.positions.join(", ")}\nPaíses: ${config.countries.join(", ")}\n\nPuedes inspeccionar el progreso con:\nnpx workflow web ${json.runId}`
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

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-zinc-950">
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
                Encuentra decisores en instituciones educativas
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
                Configuración
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
                Reiniciar
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex flex-1 w-full max-w-4xl flex-col items-center justify-center gap-8 py-12 px-6">
        {state === "onboarding" && (
          <div className="w-full">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100 mb-2">
                Configura tu búsqueda
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto text-balance">
                Personaliza qué tipo de decisores y datos quieres encontrar en
                instituciones educativas de Latinoamérica
              </p>
            </div>
            <OnboardingForm onComplete={handleOnboardingComplete} />
          </div>
        )}

        {state === "input" && (
          <div className="w-full">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100 mb-2">
                Agrega instituciones
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto text-balance">
                Ingresa los nombres de las instituciones educativas que deseas
                investigar
              </p>
            </div>
            <InstitutionsInput onSubmit={handleSearch} loading={loading} />

            {config && (
              <div className="mt-8 p-4 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Configuración actual
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                  <div>
                    <span className="font-medium">Posiciones:</span>{" "}
                    {config.positions.join(", ")}
                  </div>
                  <div>
                    <span className="font-medium">Países:</span>{" "}
                    {config.countries.join(", ")}
                  </div>
                  <div>
                    <span className="font-medium">Datos:</span>{" "}
                    {config.dataPriorities.join(", ")}
                  </div>
                  <div>
                    <span className="font-medium">Tipos:</span>{" "}
                    {config.institutionTypes.join(", ")}
                  </div>
                </div>
              </div>
            )}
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

            <div className="mt-8 flex justify-center">
              <button
                onClick={() => setState("input")}
                className="rounded-full border border-zinc-300 px-6 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Nueva búsqueda
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="max-w-4xl mx-auto px-6 py-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
          LeadHunter EDU - Agente durable para encontrar decisores en
          instituciones educativas
        </div>
      </footer>
    </div>
  );
}
