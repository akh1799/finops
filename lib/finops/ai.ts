import OpenAI from "openai";
import type { FinopsEvent } from "./index";
import { getRecentMemories, pushMemory } from "./memory";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AiAnalysisResult {
  summary: string;
  rootCause: string;
  actions: string[];
}

export async function generateFinopsAnalysis(
  events: FinopsEvent[]
): Promise<AiAnalysisResult> {
  const context = getRecentMemories();
  const system = `You are StackPilot, a pragmatic FinOps expert.
Analyze cost anomalies using AWS cost events, Datadog signals, and GitHub commits.
Return concise, actionable outputs. Prefer evidence from the provided signals.
Output JSON with keys: summary, rootCause, actions (array of short steps).`;

  const user = JSON.stringify({
    recentContext: context,
    currentWindow: events,
  });

  try {
    const chat = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const content = chat.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(content);
    const result: AiAnalysisResult = {
      summary: parsed.summary || "",
      rootCause: parsed.rootCause || "",
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
    };

    // store memory for future windows
    pushMemory({
      timestamp: new Date().toISOString(),
      ai: result,
      signals: events.slice(0, 8),
    });

    return result;
  } catch (err) {
    // Fallback: minimal deterministic output
    return {
      summary: "Detected potential cost anomaly. Limited analysis available.",
      rootCause: "Insufficient signals or model unavailable.",
      actions: [
        "Validate recent deploys and feature flags",
        "Check autoscaling and instance families for regressions",
        "Compare service-level load vs baseline",
      ],
    };
  }
}


