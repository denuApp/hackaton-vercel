import { DurableAgent } from "@workflow/ai/agent";
import { getWritable } from "workflow";
import { z } from "zod";
import type { UIMessageChunk } from "ai";
import type {
  OnboardingConfig,
  InstitutionResult,
} from "@/lib/types";

// Step function for searching educational institution databases
async function searchInstitutionDatabase({
  country,
  institutionType,
}: {
  country: string;
  institutionType: string;
}): Promise<string> {
  "use step";
  // In a real implementation, this would query educational databases
  const databases: Record<string, string> = {
    Mexico: "SEP/ANUIES database",
    Argentina: "CONEAU/Ministry of Education registry",
    Colombia: "MEN/SNIES database",
    Chile: "MINEDUC/CNA registry",
    Peru: "SUNEDU/MINEDU database",
    Brazil: "MEC/INEP database",
  };
  const db = databases[country] || "local educational registry";
  return `Searched ${db} for ${institutionType} institutions in ${country}. Found list of accredited institutions with basic information.`;
}

// Step function for searching institution website
async function searchInstitutionWebsite({
  institutionName,
  country,
}: {
  institutionName: string;
  country: string;
}): Promise<string> {
  "use step";
  return `Searched official website for ${institutionName} in ${country}. Found institutional pages with staff directory and contact information.`;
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
  return `Searched LinkedIn for ${position} at ${institutionName}. Found potential profiles with professional information.`;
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
  const directories: Record<string, string[]> = {
    Mexico: ["SEP", "ANUIES", "CONACYT"],
    Argentina: ["CONEAU", "Ministry of Education"],
    Colombia: ["MEN", "ICFES"],
    Chile: ["MINEDUC", "CNA"],
    Peru: ["SUNEDU", "MINEDU"],
    Brazil: ["MEC", "INEP", "CAPES"],
  };
  const relevantDirs = directories[country] || ["local educational directory"];
  return `Searched educational directories (${relevantDirs.join(", ")}) for ${institutionName}. Found institutional records and accreditation data.`;
}

// Step function for searching social media
async function searchSocialMedia({
  institutionName,
}: {
  institutionName: string;
}): Promise<string> {
  "use step";
  return `Searched Facebook and institutional social media for ${institutionName}. Found public pages with contact information and staff mentions.`;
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
  const result: InstitutionResult = {
    institutionName,
    country,
    decisionMakers: [],
    searchedAt: new Date().toISOString(),
  };
  return result;
}

export async function runLeadHunterAgent(config: OnboardingConfig) {
  "use workflow";

  const positionLabels: Record<string, string> = {
    director: "Director/Principal",
    rector: "Rector/President",
    academic_coordinator: "Academic Coordinator/Dean",
    it_head: "IT Director/CTO",
    admin_head: "Administrative Director/CFO",
  };

  const institutionTypeLabels: Record<string, string> = {
    k12: "K-12 Schools (primary and secondary)",
    university: "Universities and Higher Education",
    technical: "Technical and Vocational Institutes",
    language: "Language Schools",
    online: "Online Education Platforms",
  };

  const targetPositions = config.positions.map((p) => positionLabels[p] || p);
  const targetTypes = config.institutionTypes.map((t) => institutionTypeLabels[t] || t);
  const countries = config.countries.join(", ");

  const systemPrompt = `You are LeadHunter EDU, an AI agent specialized in finding key decision-makers at educational institutions in Latin America.

YOUR TASK:
1. First, DISCOVER educational institutions matching the user's criteria
2. Then, for each discovered institution, find the decision-makers

INSTITUTION DISCOVERY:
- Search for ${targetTypes.join(", ")} in: ${countries}
- Use the searchInstitutionDatabase tool to find institutions
- Aim to discover 5-10 relevant institutions per country

TARGET POSITIONS TO FIND:
${targetPositions.join(", ")}

FOR EACH DECISION-MAKER, PROVIDE:
- Full name
- Exact position/title
- LinkedIn URL (if available)
- Phone number (marked as "direct" or "reception")
- Institutional email
- Confidence level: "high" (verified official source), "medium" (secondary source), "low" (indirect reference)
- Source link for verification

DATA PRIORITY: ${config.dataPriorities.join(", ")}

SEARCH STRATEGY:
1. Start by searching educational databases to discover institutions
2. For each institution found, search their official website
3. Search LinkedIn for profiles matching institution + position
4. Check educational directories (SEP/ANUIES in Mexico, CONEAU in Argentina, etc.)
5. Search institutional Facebook pages (very important in LATAM)
6. Search educational news for recent mentions

IMPORTANT: Always provide the exact source link where you found the information so SDRs can verify.

Format your findings clearly with institution name as header, followed by each decision-maker found.`;

  const agent = new DurableAgent({
    model: "anthropic/claude-sonnet-4-5",
    system: systemPrompt,
    tools: {
      searchInstitutionDatabase: {
        description:
          "Search official educational institution databases to discover institutions in a specific country. Use this first to find institutions.",
        inputSchema: z.object({
          country: z.string().describe("Country to search in"),
          institutionType: z.string().describe("Type of institution (K-12, university, technical, etc.)"),
        }),
        execute: searchInstitutionDatabase,
      },
      searchInstitutionWebsite: {
        description:
          "Search the official website of an educational institution for staff directory and contact information",
        inputSchema: z.object({
          institutionName: z.string().describe("Name of the institution"),
          country: z.string().describe("Country where it is located"),
        }),
        execute: searchInstitutionWebsite,
      },
      searchLinkedIn: {
        description:
          "Search LinkedIn profiles filtering by institution and position",
        inputSchema: z.object({
          institutionName: z.string().describe("Name of the institution"),
          position: z.string().describe("Position/role to search for"),
        }),
        execute: searchLinkedIn,
      },
      searchEducationalDirectories: {
        description:
          "Search official educational directories (SEP, ANUIES, CONEAU, etc.) for institution records",
        inputSchema: z.object({
          institutionName: z.string().describe("Name of the institution"),
          country: z.string().describe("Country of the institution"),
        }),
        execute: searchEducationalDirectories,
      },
      searchSocialMedia: {
        description:
          "Search institutional social media (Facebook, Twitter) for contact information",
        inputSchema: z.object({
          institutionName: z.string().describe("Name of the institution"),
        }),
        execute: searchSocialMedia,
      },
      searchEducationalNews: {
        description:
          "Search local educational news for mentions of institution decision-makers",
        inputSchema: z.object({
          institutionName: z.string().describe("Name of the institution"),
          position: z.string().describe("Position to search for"),
        }),
        execute: searchEducationalNews,
      },
      compileResults: {
        description:
          "Compile and structure the results found for an institution",
        inputSchema: z.object({
          institutionName: z.string(),
          country: z.string(),
          rawData: z
            .string()
            .describe("Collected data from all sources"),
        }),
        execute: compileResults,
      },
    },
  });

  const userMessage = `Please start researching educational institutions and their decision-makers based on my configuration:

Countries: ${countries}
Institution types: ${targetTypes.join(", ")}
Target positions: ${targetPositions.join(", ")}

First, discover relevant institutions in each country using the searchInstitutionDatabase tool. Then for each institution you find, search for the decision-makers using all available tools.

Remember to include confidence levels and source links for each piece of contact information you find.`;

  const result = await agent.stream({
    messages: [{ role: "user", content: userMessage }],
    writable: getWritable<UIMessageChunk>(),
    maxSteps: 50,
  });

  return result.messages;
}
