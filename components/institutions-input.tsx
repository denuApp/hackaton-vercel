"use client";

import { useState } from "react";
import { Search, Plus, X, Play } from "lucide-react";

interface InstitutionsInputProps {
  onSubmit: (institutions: string[]) => void;
  loading: boolean;
}

export function InstitutionsInput({
  onSubmit,
  loading,
}: InstitutionsInputProps) {
  const [institutions, setInstitutions] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState("");

  const addInstitution = () => {
    const trimmed = currentInput.trim();
    if (trimmed && !institutions.includes(trimmed)) {
      setInstitutions([...institutions, trimmed]);
      setCurrentInput("");
    }
  };

  const removeInstitution = (index: number) => {
    setInstitutions(institutions.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addInstitution();
    }
  };

  const handleSubmit = () => {
    if (institutions.length > 0) {
      onSubmit(institutions);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-medium text-zinc-800 dark:text-zinc-200 mb-2">
          Instituciones a investigar
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Agrega las instituciones educativas que deseas investigar. El agente
          buscará los decisores clave de cada una.
        </p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ej: Universidad de Buenos Aires, ITESM Campus Monterrey..."
            className="w-full rounded-lg border border-zinc-300 bg-white pl-10 pr-4 py-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
            disabled={loading}
          />
        </div>
        <button
          onClick={addInstitution}
          disabled={!currentInput.trim() || loading}
          className="rounded-lg bg-zinc-100 px-4 py-3 text-zinc-700 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {institutions.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Lista de instituciones ({institutions.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {institutions.map((institution, index) => (
              <div
                key={index}
                className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5 text-sm text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300"
              >
                <span>{institution}</span>
                <button
                  onClick={() => removeInstitution(index)}
                  className="rounded-full p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-600"
                  disabled={loading}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={institutions.length === 0 || loading}
        className="w-full flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Buscando decisores...
          </>
        ) : (
          <>
            <Play className="h-4 w-4" />
            Iniciar búsqueda
          </>
        )}
      </button>
    </div>
  );
}
