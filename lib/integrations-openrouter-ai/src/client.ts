import OpenAI from "openai";

// Accepts either OPENROUTER_API_KEY or OPENAI_API_KEY — both are passed to
// the OpenRouter endpoint so you can store your OpenRouter key under either name.
const apiKey = process.env.OPENROUTER_API_KEY ?? process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error(
    "Set OPENROUTER_API_KEY (or OPENAI_API_KEY) to your OpenRouter API key.",
  );
}

export const openrouter = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey,
  defaultHeaders: {
    "HTTP-Referer": "https://soulrealm.ai",
    "X-Title": "SoulRealm",
  },
});
