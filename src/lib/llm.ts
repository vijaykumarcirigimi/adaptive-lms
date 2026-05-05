import { createOpenAI } from "@ai-sdk/openai";

export const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const LLM_MODELS = {
  explain:   process.env.LLM_EXPLAIN_MODEL ?? "deepseek/deepseek-chat",
  bridge:    process.env.LLM_BRIDGE_MODEL  ?? "deepseek/deepseek-chat",
  coach:     process.env.LLM_COACH_MODEL   ?? "deepseek/deepseek-chat",
  studyPlan: process.env.LLM_PLAN_MODEL    ?? "deepseek/deepseek-chat",
} as const;

// paste PRINCE2 knowledge base context here
export const PRINCE2_SYSTEM_PROMPT = `You are an expert PRINCE2 Practitioner tutor.`;
