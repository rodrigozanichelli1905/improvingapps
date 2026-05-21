// Anthropic API client - direct browser calls
// Replaces tRPC/Manus invokeLLM

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

export async function callClaude(
  messages: { role: "user" | "assistant"; content: string }[],
  systemPrompt: string,
  jsonMode = false
): Promise<string> {
  const apiKey = (window as any).__ANTHROPIC_KEY__ as string | undefined;
  if (!apiKey) throw new Error("API key not configured. Please set your Anthropic API key in Settings.");

  const body: any = {
    model: MODEL,
    max_tokens: 1500,
    system: systemPrompt,
    messages,
  };

  if (jsonMode) {
    body.temperature = 0;
  }

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return data.content?.[0]?.text?.trim() ?? "";
}

// ── SOW-specific helpers ──────────────────────────────────────────────────────

const SOW_SYSTEM = `You are an expert IT consulting proposal writer specializing in SAP, cloud, and enterprise technology projects. Write clear, professional, and concise Statement of Work (SOW) content in English. Use formal, precise, client-focused language. Avoid apostrophes (use full words) and unicode dashes (use hyphens). Always write in third person.`;

export async function enrichOverview(currentText: string, clientName: string, projectName: string): Promise<string> {
  const prompt = `Write a professional project overview paragraph for a Statement of Work.

Client: ${clientName || "[Client]"}
Project: ${projectName || "[Project]"}
Current text: "${currentText || "(empty)"}"

Write 2-3 sentences describing what the customer is looking to achieve and the overall goal of the engagement. Be specific to the project name. Return only the overview text, nothing else.`;

  return callClaude([{ role: "user", content: prompt }], SOW_SYSTEM);
}

type DetailLevel = "brief" | "standard" | "detailed";
type Section = "scope" | "assumption" | "customerActivity";

export async function enrichText(
  section: Section,
  currentText: string,
  context: { clientName?: string; projectName?: string; projectOverview?: string; itemTitle?: string; detailLevel?: DetailLevel }
): Promise<string> {
  const detailLevel = context.detailLevel ?? "standard";
  const lengthGuide: Record<DetailLevel, Record<Section, string>> = {
    brief:    { scope: "1 short paragraph (2-3 sentences max)", assumption: "1 concise sentence", customerActivity: "a short phrase (under 12 words)" },
    standard: { scope: "1-2 paragraphs", assumption: "1-2 sentences", customerActivity: "1 clear sentence" },
    detailed: { scope: "2-3 detailed paragraphs covering activities, approach, and expected outcomes", assumption: "2-3 sentences with context and impact", customerActivity: "1-2 sentences with rationale" },
  };

  const projectContext = [
    context.clientName ? `Client: ${context.clientName}` : "",
    context.projectName ? `Project: ${context.projectName}` : "",
    context.projectOverview ? `Overview: ${context.projectOverview}` : "",
  ].filter(Boolean).join("\n");

  let prompt = "";
  if (section === "scope") {
    prompt = `You are writing a deliverable/workstream description for a Statement of Work.\n\n${projectContext ? `Project context:\n${projectContext}\n\n` : ""}Deliverable title: "${context.itemTitle || "Deliverable"}"\n\nCurrent description:\n"${currentText || "(empty - generate a professional description based on the title)"}"\n\nDetail level: ${detailLevel.toUpperCase()} - Write ${lengthGuide[detailLevel].scope}.\nWrite as flowing paragraphs (no bullet points). Return only the enriched description text, nothing else.`;
  } else if (section === "assumption") {
    prompt = `You are writing an assumption for a Statement of Work.\n\n${projectContext ? `Project context:\n${projectContext}\n\n` : ""}Assumption title: "${context.itemTitle || "Assumption"}"\n\nCurrent description:\n"${currentText || "(empty - generate a professional assumption description based on the title)"}"\n\nDetail level: ${detailLevel.toUpperCase()} - Write ${lengthGuide[detailLevel].assumption}.\nNo bullet points. Return only the enriched assumption text, nothing else.`;
  } else {
    prompt = `You are writing a customer responsibility item for a Statement of Work.\n\n${projectContext ? `Project context:\n${projectContext}\n\n` : ""}Category: "${context.itemTitle || "Customer Responsibility"}"\n\nCurrent text:\n"${currentText || "(empty - generate a professional responsibility description based on the category)"}"\n\nDetail level: ${detailLevel.toUpperCase()} - Write ${lengthGuide[detailLevel].customerActivity}.\nMake it actionable and professional. Return only the enriched text, nothing else.`;
  }

  return callClaude([{ role: "user", content: prompt }], SOW_SYSTEM);
}

export async function generateFullSOW(clientName: string, projectName: string, projectOverview?: string): Promise<any> {
  const context = `Client: ${clientName || "[Client]"}\nProject: ${projectName || "[Project]"}\nOverview: ${projectOverview || "(not provided)"}`;

  const prompt = `Generate a complete T&M Statement of Work structure for the following project:\n\n${context}\n\nReturn a JSON object with exactly this structure (fill in all fields with professional content):\n{\n  "projectOverview": "2-3 sentence overview",\n  "scopeItems": [{ "title": "Deliverable title", "description": "2-3 paragraph description" }],\n  "assumptions": [{ "title": "Assumption title", "description": "1-2 sentence description" }],\n  "outOfScope": ["Out of scope item description"],\n  "approachDescription": "2-3 sentence description",\n  "timelinePhases": [{ "phase": "Phase 1 - Discovery", "duration": "2 weeks", "description": "Brief description" }],\n  "customerActivities": [{ "category": "Customer Project Management", "items": ["item 1", "item 2"] }]\n}\n\nReturn only the JSON object, no markdown, no extra text.`;

  const text = await callClaude(
    [{ role: "user", content: prompt }],
    `You are an expert IT consulting proposal writer. Generate a complete Statement of Work structure in JSON format. All text must be in English, professional, formal, and avoid apostrophes and unicode dashes.`,
    true
  );

  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}
