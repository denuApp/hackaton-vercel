import { DurableAgent } from "@workflow/ai/agent";
import { getWritable } from "workflow";
import { z } from "zod";
import type { UIMessageChunk } from "ai";
import type {
  OnboardingConfig,
  InstitutionResult,
  DecisionMaker,
} from "@/lib/types";

// Step function for searching institution website
async function searchInstitutionWebsite({
  institutionName,
  country,
}: {
  institutionName: string;
  country: string;
}): Promise<string> {
  "use step";
  // In a real implementation, this would use a web scraping service
  // For now, we simulate the search
  return `Searched official website for ${institutionName} in ${country}. Found institutional pages with staff directory.`;
}

// Step function for LinkedIn search
async function searchLinkedIn({
  institutionName,
  position,
}: {
  institutionName: string;
  position: string;
}): Promise<string> {
  "use step";
  // In a real implementation, this would use LinkedIn API or scraping
  return `Searched LinkedIn for ${position} at ${institutionName}. Found potential profiles.`;
}

// Step function for searching educational directories
async function searchEducationalDirectories({
  institutionName,
  country,
}: {
  institutionName: string;
  country: string;
}): Promise<string> {
  "use step";
  // Would search SEP (Mexico), ANUIES, CONEAU (Argentina), etc.
  const directories: Record<string, string[]> = {
    México: ["SEP", "ANUIES", "CONACYT"],
    Argentina: ["CONEAU", "Ministerio de Educación"],
    Colombia: ["MEN", "ICFES"],
    Chile: ["MINEDUC", "CNA"],
    Perú: ["SUNEDU", "MINEDU"],
  };
  const relevantDirs = directories[country] || ["Directorio educativo local"];
  return `Searched educational directories (${relevantDirs.join(", ")}) for ${institutionName}. Found institutional records.`;
}

// Step function for searching social media
async function searchSocialMedia({
  institutionName,
}: {
  institutionName: string;
}): Promise<string> {
  "use step";
  return `Searched Facebook and institutional social media for ${institutionName}. Found public pages with contact information.`;
}

// Step function for searching news
async function searchEducationalNews({
  institutionName,
  position,
}: {
  institutionName: string;
  position: string;
}): Promise<string> {
  "use step";
  return `Searched educational news for mentions of ${position} at ${institutionName}. Found recent articles and announcements.`;
}

// Step function to compile and validate results
async function compileResults({
  institutionName,
  country,
  rawData,
}: {
  institutionName: string;
  country: string;
  rawData: string;
}): Promise<InstitutionResult> {
  "use step";
  // Parse the agent's findings and structure them
  // In production, this would parse actual scraped data
  const result: InstitutionResult = {
    institutionName,
    country,
    decisionMakers: [],
    searchedAt: new Date().toISOString(),
  };

  // The agent would populate this based on actual findings
  return result;
}

export async function runLeadHunterAgent(
  institutions: string[],
  config: OnboardingConfig
) {
  "use workflow";

  const positionLabels: Record<string, string> = {
    director: "Director",
    rector: "Rector",
    academic_coordinator: "Coordinador Académico",
    it_head: "Jefe de TI",
    admin_head: "Jefe Administrativo",
  };

  const targetPositions = config.positions.map((p) => positionLabels[p] || p);
  const countries = config.countries.join(", ");

  const systemPrompt = `Eres LeadHunter EDU, un agente especializado en encontrar decisores clave en instituciones educativas de Latinoamérica.

Tu objetivo es encontrar información de contacto verificada de los siguientes cargos: ${targetPositions.join(", ")}.

Para cada institución, debes:
1. Buscar en el sitio web oficial de la institución
2. Buscar perfiles en LinkedIn filtrando por institución y cargo
3. Consultar directorios educativos oficiales del país (SEP/ANUIES en México, CONEAU en Argentina, etc.)
4. Revisar páginas de Facebook institucionales (muy importantes en LATAM)
5. Buscar en noticias educativas locales

Para cada decisor encontrado, proporciona:
- Nombre completo
- Cargo exacto
- URL de LinkedIn (si existe)
- Teléfono (marcado como "directo" o "recepción")
- Email institucional
- Nivel de confianza del dato: "alta" (fuente oficial verificada), "media" (fuente secundaria), "baja" (referencia indirecta)
- Link a la fuente exacta para verificación

Prioriza los siguientes tipos de datos: ${config.dataPriorities.join(", ")}.
Países de operación: ${countries}.

IMPORTANTE: Siempre proporciona el link a la fuente exacta donde encontraste la información para que el SDR pueda verificar.`;

  const agent = new DurableAgent({
    model: "anthropic/claude-sonnet-4-5",
    system: systemPrompt,
    tools: {
      searchInstitutionWebsite: {
        description:
          "Busca en el sitio web oficial de una institución educativa para encontrar información de contacto y directorio de personal",
        inputSchema: z.object({
          institutionName: z.string().describe("Nombre de la institución"),
          country: z.string().describe("País donde está ubicada"),
        }),
        execute: searchInstitutionWebsite,
      },
      searchLinkedIn: {
        description:
          "Busca perfiles de LinkedIn filtrando por institución y cargo",
        inputSchema: z.object({
          institutionName: z.string().describe("Nombre de la institución"),
          position: z.string().describe("Cargo a buscar"),
        }),
        execute: searchLinkedIn,
      },
      searchEducationalDirectories: {
        description:
          "Busca en directorios educativos oficiales del país (SEP, ANUIES, CONEAU, etc.)",
        inputSchema: z.object({
          institutionName: z.string().describe("Nombre de la institución"),
          country: z.string().describe("País de la institución"),
        }),
        execute: searchEducationalDirectories,
      },
      searchSocialMedia: {
        description:
          "Busca en redes sociales institucionales (Facebook, Twitter) para encontrar información de contacto",
        inputSchema: z.object({
          institutionName: z.string().describe("Nombre de la institución"),
        }),
        execute: searchSocialMedia,
      },
      searchEducationalNews: {
        description:
          "Busca en noticias educativas locales menciones de decisores de la institución",
        inputSchema: z.object({
          institutionName: z.string().describe("Nombre de la institución"),
          position: z.string().describe("Cargo a buscar"),
        }),
        execute: searchEducationalNews,
      },
      compileResults: {
        description:
          "Compila y estructura los resultados encontrados para una institución",
        inputSchema: z.object({
          institutionName: z.string(),
          country: z.string(),
          rawData: z
            .string()
            .describe("Datos recopilados de todas las fuentes"),
        }),
        execute: compileResults,
      },
    },
  });

  const institutionsList = institutions.join("\n- ");
  const userMessage = `Por favor investiga las siguientes instituciones educativas y encuentra los decisores clave con su información de contacto:

- ${institutionsList}

Para cada institución, usa todas las herramientas disponibles para encontrar la información más completa y verificada posible. Recuerda incluir el nivel de confianza y la fuente exacta de cada dato.`;

  const result = await agent.stream({
    messages: [{ role: "user", content: userMessage }],
    writable: getWritable<UIMessageChunk>(),
    maxSteps: 30,
  });

  return result.messages;
}
