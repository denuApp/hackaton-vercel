export type InstitutionType = "k12" | "university" | "technical" | "all";

export type PositionType =
  | "director"
  | "rector"
  | "academic_coordinator"
  | "it_head"
  | "admin_head";

export type DataPriority = "linkedin" | "phone" | "email";

export type ConfidenceLevel = "alta" | "media" | "baja";

export interface OnboardingConfig {
  institutionTypes: InstitutionType[];
  positions: PositionType[];
  countries: string[];
  dataPriorities: DataPriority[];
}

export interface DecisionMaker {
  name: string;
  position: string;
  linkedinUrl: string | null;
  phone: string | null;
  phoneType: "directo" | "recepcion" | null;
  email: string | null;
  confidence: ConfidenceLevel;
  sourceUrl: string;
  sourceDescription: string;
}

export interface InstitutionResult {
  institutionName: string;
  country: string;
  decisionMakers: DecisionMaker[];
  searchedAt: string;
}

export interface LeadHunterRequest {
  institutions: string[];
  config: OnboardingConfig;
}

export const INSTITUTION_TYPE_LABELS: Record<InstitutionType, string> = {
  k12: "Colegios K-12",
  university: "Universidades",
  technical: "Institutos Técnicos",
  all: "Todos",
};

export const POSITION_LABELS: Record<PositionType, string> = {
  director: "Director",
  rector: "Rector",
  academic_coordinator: "Coordinador Académico",
  it_head: "Jefe de TI",
  admin_head: "Jefe Administrativo",
};

export const DATA_PRIORITY_LABELS: Record<DataPriority, string> = {
  linkedin: "LinkedIn",
  phone: "Teléfono directo",
  email: "Email institucional",
};

export const CONFIDENCE_COLORS: Record<ConfidenceLevel, string> = {
  alta: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  media:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  baja: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};
