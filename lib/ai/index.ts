import { AI_MODEL, AI_PROVIDER } from "@/lib/env";

/**
 * AI seam. The default `template` provider costs nothing and simply returns the
 * staff-approved wording. The model never decides anything: it may only smooth
 * a template's wording or write the narrative paragraph of the owner summary
 * from numbers supplied to it.
 *
 * TODO(prod): signed BAA with the model provider, per-clinic data controls,
 * prompt/response logging redaction, and a spend cap.
 */

export interface NarrativeInput {
  metrics: unknown;
  fallback: string;
}

export interface AiAdapter {
  readonly provider: "template" | "anthropic";
  rewriteTemplate(body: string): Promise<{ body: string; source: "template" | "ai" }>;
  writeNarrative(input: NarrativeInput): Promise<{ narrative: string; source: "template" | "ai" }>;
}

const templateAdapter: AiAdapter = {
  provider: "template",
  async rewriteTemplate(body) {
    return { body, source: "template" };
  },
  async writeNarrative({ fallback }) {
    return { narrative: fallback, source: "template" };
  },
};

const SUMMARY_SYSTEM = `You write the narrative paragraph of a daily operations summary for the owner of a US primary care clinic.
Rules, all mandatory:
- 4 to 6 short sentences of plain English.
- No clinical content, no diagnoses, no patient names.
- Use ONLY numbers that appear in the JSON you are given. Never round, estimate, sum or invent a number.
- Do not give medical, legal or financial advice.
- If the data is thin, say so plainly.
- Output the paragraph only, no heading, no markdown.`;

/** Any number in the model output must already exist in the metrics JSON. */
export function numbersAreGrounded(output: string, metrics: unknown): boolean {
  const haystack = JSON.stringify(metrics);
  const allowed = new Set(
    (haystack.match(/-?\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, "")),
  );
  const produced = output.match(/-?\d[\d,]*(?:\.\d+)?/g) ?? [];
  return produced.every((n) => allowed.has(n.replace(/,/g, "")));
}

const anthropicAdapter: AiAdapter = {
  provider: "anthropic",
  async rewriteTemplate(body) {
    try {
      const text = await callModel(
        "Rewrite this patient reminder in plainer, warmer English. Keep every instruction and every placeholder exactly as written. Reply with the message only, and end with 'Reply STOP to opt out.'",
        body,
        300,
      );
      return text ? { body: text, source: "ai" } : { body, source: "template" };
    } catch {
      return { body, source: "template" };
    }
  },
  async writeNarrative({ metrics, fallback }) {
    try {
      const text = await callModel(SUMMARY_SYSTEM, JSON.stringify(metrics, null, 2), 500);
      if (!text || !numbersAreGrounded(text, metrics) || text.split(/[.!?]/).filter(Boolean).length < 3) {
        return { narrative: fallback, source: "template" };
      }
      return { narrative: text, source: "ai" };
    } catch {
      return { narrative: fallback, source: "template" };
    }
  },
};

async function callModel(system: string, user: string, maxTokens: number): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  // Always check why generation stopped before reading content.
  if (response.stop_reason !== "end_turn" && response.stop_reason !== "stop_sequence") return null;
  const block = response.content.find((part) => part.type === "text");
  return block && block.type === "text" ? block.text.trim() : null;
}

export const ai: AiAdapter = AI_PROVIDER === "anthropic" ? anthropicAdapter : templateAdapter;
