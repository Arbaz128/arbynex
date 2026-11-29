import "server-only";
import { anthropic } from "@ai-sdk/anthropic";
import { groq } from "@ai-sdk/groq";

/**
 * Anthropic (SITE_AGENT_MODEL, default claude-haiku-5-5) when ANTHROPIC_API_KEY is set,
 * otherwise Groq (GROQ_MODEL, default openai/gpt-oss-120b) when GROQ_API_KEY is set.
 * Null when neither key is set: callers fall back to a labelled offline mode.
 */
export function pickModel() {
  if (process.env.ANTHROPIC_API_KEY) return anthropic(process.env.SITE_AGENT_MODEL || "claude-haiku-5-5");
  if (process.env.GROQ_API_KEY) return groq(process.env.GROQ_MODEL || "openai/gpt-oss-120b");
  return null;
}

/** Shared generation options: gpt-oss on Groq counts reasoning tokens, so it needs more room. */
export function modelOptions(anthropicMax = 400) {
  return {
    maxOutputTokens: process.env.ANTHROPIC_API_KEY ? anthropicMax : 1200,
    providerOptions: { groq: { reasoningEffort: "low" as const, reasoningFormat: "hidden" as const } },
  };
}
