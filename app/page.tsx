"use client";

import { useState } from "react";

export default function Home() {
  const [companyName, setCompanyName] = useState("Colegio Cumbres CDMX");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ runId?: string; error?: string } | null>(
    null,
  );

  async function startRun(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName }),
      });
      const json = await res.json();
      if (!res.ok) {
        setResult({ error: json.error ?? "failed" });
      } else {
        setResult({ runId: json.runId });
      }
    } catch (err) {
      setResult({ error: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-start justify-center gap-8 py-24 px-8 sm:px-16">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Outbound Collector
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Agente durable de outbound para OrderEAT — investiga la cuenta,
            redacta el email y lo registra en el CRM. Sobrevive a reinicios y
            se reanuda automáticamente.
          </p>
        </div>

        <form onSubmit={startRun} className="flex w-full flex-col gap-3">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Cuenta objetivo
          </label>
          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Nombre de la escuela / universidad"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-black placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          <button
            type="submit"
            disabled={loading || !companyName.trim()}
            className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            {loading ? "Lanzando workflow…" : "Iniciar agente"}
          </button>
        </form>

        {result?.runId && (
          <div className="w-full rounded-lg border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="font-medium text-black dark:text-zinc-50">
              Workflow iniciado
            </p>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Run ID: <code>{result.runId}</code>
            </p>
            <p className="mt-2 text-zinc-500">
              Inspeccionalo con <code>npx workflow web</code> o{" "}
              <code>npx workflow inspect runs</code>.
            </p>
          </div>
        )}

        {result?.error && (
          <div className="w-full rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            Error: {result.error}
          </div>
        )}
      </main>
    </div>
  );
}
