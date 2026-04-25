"use client";

import { useState } from "react";
import {
  type OnboardingConfig,
  type InstitutionType,
  type PositionType,
  type DataPriority,
  INSTITUTION_TYPE_LABELS,
  POSITION_LABELS,
  DATA_PRIORITY_LABELS,
} from "@/lib/types";
import { Building2, Users, Globe, Database, ArrowRight } from "lucide-react";

interface OnboardingFormProps {
  onComplete: (config: OnboardingConfig) => void;
}

const COUNTRIES = [
  "México",
  "Argentina",
  "Colombia",
  "Chile",
  "Perú",
  "Ecuador",
  "Venezuela",
  "Uruguay",
  "Paraguay",
  "Bolivia",
  "Costa Rica",
  "Panamá",
  "Guatemala",
  "Honduras",
  "El Salvador",
  "Nicaragua",
  "República Dominicana",
  "España",
];

export function OnboardingForm({ onComplete }: OnboardingFormProps) {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<OnboardingConfig>({
    institutionTypes: [],
    positions: [],
    countries: [],
    dataPriorities: [],
  });

  const toggleArrayItem = <T extends string>(
    array: T[],
    item: T,
    setter: (arr: T[]) => void
  ) => {
    if (array.includes(item)) {
      setter(array.filter((i) => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return config.institutionTypes.length > 0;
      case 2:
        return config.positions.length > 0;
      case 3:
        return config.countries.length > 0;
      case 4:
        return config.dataPriorities.length > 0;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onComplete(config);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-zinc-700 dark:text-zinc-300">
              <Building2 className="h-5 w-5" />
              <h2 className="text-lg font-medium">Tipo de instituciones</h2>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Selecciona los tipos de instituciones educativas que te interesan
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(
                Object.entries(INSTITUTION_TYPE_LABELS) as [
                  InstitutionType,
                  string,
                ][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() =>
                    toggleArrayItem(config.institutionTypes, key, (arr) =>
                      setConfig({ ...config, institutionTypes: arr })
                    )
                  }
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                    config.institutionTypes.includes(key)
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950 dark:text-emerald-300"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-zinc-700 dark:text-zinc-300">
              <Users className="h-5 w-5" />
              <h2 className="text-lg font-medium">Cargos objetivo</h2>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Selecciona los cargos de decisores que buscas
            </p>
            <div className="grid grid-cols-1 gap-3">
              {(
                Object.entries(POSITION_LABELS) as [PositionType, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() =>
                    toggleArrayItem(config.positions, key, (arr) =>
                      setConfig({ ...config, positions: arr })
                    )
                  }
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                    config.positions.includes(key)
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950 dark:text-emerald-300"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-zinc-700 dark:text-zinc-300">
              <Globe className="h-5 w-5" />
              <h2 className="text-lg font-medium">Países de operación</h2>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Selecciona los países donde buscas instituciones
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
              {COUNTRIES.map((country) => (
                <button
                  key={country}
                  onClick={() =>
                    toggleArrayItem(config.countries, country, (arr) =>
                      setConfig({ ...config, countries: arr })
                    )
                  }
                  className={`rounded-lg border px-3 py-2 text-left text-sm transition-all ${
                    config.countries.includes(country)
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950 dark:text-emerald-300"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
                  }`}
                >
                  {country}
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-zinc-700 dark:text-zinc-300">
              <Database className="h-5 w-5" />
              <h2 className="text-lg font-medium">Prioridad de datos</h2>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Selecciona qué tipos de datos priorizas encontrar
            </p>
            <div className="grid grid-cols-1 gap-3">
              {(
                Object.entries(DATA_PRIORITY_LABELS) as [DataPriority, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() =>
                    toggleArrayItem(config.dataPriorities, key, (arr) =>
                      setConfig({ ...config, dataPriorities: arr })
                    )
                  }
                  className={`rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                    config.dataPriorities.includes(key)
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950 dark:text-emerald-300"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full mx-1 transition-colors ${
                s <= step
                  ? "bg-emerald-500"
                  : "bg-zinc-200 dark:bg-zinc-700"
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
          Paso {step} de 4
        </p>
      </div>

      {renderStep()}

      <div className="mt-8 flex gap-3">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Anterior
          </button>
        )}
        <button
          onClick={handleNext}
          disabled={!canProceed()}
          className="flex-1 flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {step === 4 ? "Comenzar" : "Siguiente"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
