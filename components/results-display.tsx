"use client";

import {
  type DecisionMaker,
  type ConfidenceLevel,
  CONFIDENCE_COLORS,
} from "@/lib/types";
import {
  Linkedin,
  Phone,
  Mail,
  ExternalLink,
  Building2,
  User,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface ResultsDisplayProps {
  runId: string | null;
  streaming: boolean;
  streamContent: string;
}

// Mock parsed results for display (in production, this would parse the agent's output)
interface ParsedResult {
  institution: string;
  decisionMakers: DecisionMaker[];
}

function ConfidenceBadge({ level }: { level: ConfidenceLevel }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${CONFIDENCE_COLORS[level]}`}
    >
      {level === "alta" ? (
        <CheckCircle2 className="h-3 w-3" />
      ) : (
        <AlertCircle className="h-3 w-3" />
      )}
      Confianza {level}
    </span>
  );
}

function DecisionMakerCard({ dm }: { dm: DecisionMaker }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <User className="h-4 w-4 text-zinc-400" />
            <h4 className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
              {dm.name}
            </h4>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3">
            {dm.position}
          </p>

          <div className="space-y-2">
            {dm.linkedinUrl && (
              <a
                href={dm.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                <Linkedin className="h-4 w-4" />
                Ver perfil de LinkedIn
              </a>
            )}

            {dm.phone && (
              <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                <Phone className="h-4 w-4" />
                <span>{dm.phone}</span>
                {dm.phoneType && (
                  <span className="text-xs text-zinc-400">
                    ({dm.phoneType})
                  </span>
                )}
              </div>
            )}

            {dm.email && (
              <a
                href={`mailto:${dm.email}`}
                className="flex items-center gap-2 text-sm text-zinc-600 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400"
              >
                <Mail className="h-4 w-4" />
                {dm.email}
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <ConfidenceBadge level={dm.confidence} />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-700">
        <a
          href={dm.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
        >
          <ExternalLink className="h-3 w-3" />
          <span className="truncate">{dm.sourceDescription}</span>
        </a>
      </div>
    </div>
  );
}

export function ResultsDisplay({
  runId,
  streaming,
  streamContent,
}: ResultsDisplayProps) {
  if (!runId && !streaming) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-zinc-800 dark:text-zinc-200">
          Resultados de la búsqueda
        </h2>
        {runId && (
          <div className="text-xs text-zinc-400">
            Run ID: <code className="font-mono">{runId}</code>
          </div>
        )}
      </div>

      {streaming && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Agente trabajando...
            </span>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <pre className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400 font-sans">
              {streamContent || "Iniciando búsqueda de decisores..."}
            </pre>
          </div>
        </div>
      )}

      {!streaming && streamContent && (
        <div className="space-y-6">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span className="font-medium text-emerald-700 dark:text-emerald-300">
                Búsqueda completada
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800">
            <h3 className="text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-3">
              Respuesta del agente
            </h3>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <pre className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300 font-sans leading-relaxed">
                {streamContent}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
