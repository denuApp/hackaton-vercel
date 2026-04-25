export type InstitutionType = "k12" | "university" | "technical" | "all";

export type PositionType =
  | "director"
  | "rector"
  | "academic_coordinator"
  | "it_head"
  | "admin_head";

export type DataPriority = "linkedin" | "phone" | "email";

export type ConfidenceLevel = "high" | "medium" | "low";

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
  phoneType: "direct" | "reception" | null;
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
  k12: "K-12 Schools",
  university: "Universities",
  technical: "Technical Institutes",
  all: "All Types",
};

export const POSITION_LABELS: Record<PositionType, string> = {
  director: "Director",
  rector: "Rector / President",
  academic_coordinator: "Academic Coordinator",
  it_head: "IT Head",
  admin_head: "Administrative Head",
};

export const DATA_PRIORITY_LABELS: Record<DataPriority, string> = {
  linkedin: "LinkedIn Profile",
  phone: "Direct Phone",
  email: "Institutional Email",
};

export const CONFIDENCE_COLORS: Record<ConfidenceLevel, string> = {
  high: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  medium:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  low: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};
