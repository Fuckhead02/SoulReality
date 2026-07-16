import { Router } from "express";
import { db, smGratitudeEntries } from "@workspace/db";
import { desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

router.get("/gratitude", async (_req, res) => {
  const rows = await db.select().from(smGratitudeEntries).orderBy(desc(smGratitudeEntries.createdAt));
  res.json(rows);
});

router.post("/gratitude", async (req, res) => {
  const { mode, content } = req.body as { mode: "daily" | "pain_to_gold" | "letter"; content: string };

  let prompt: string;
  if (mode === "daily") {
    prompt = `You are a gratitude guide for SoulMirror. Someone listed things they're grateful for:
"${content}"
For each item, write a brief, specific deeper reflection (2-3 sentences) on why it matters and what it reveals about their values. Weave the reflections together naturally. No toxic positivity, no generic praise.`;
  } else if (mode === "pain_to_gold") {
    prompt = `You are a gratitude alchemist for SoulMirror. Someone named a difficulty they're facing:
"${content}"
Without minimizing the pain or using toxic positivity, gently surface the hidden gift, strength, or lesson within this struggle — something earned through the difficulty itself, not despite it. Acknowledge the real weight of it first (1 sentence), then offer the reframe (2-3 sentences). End with one open, honest sentence they could use as the seed of their own gratitude statement for this struggle.`;
  } else {
    prompt = `You are a gratitude letter companion for SoulMirror. Someone is writing a gratitude letter:
"${content}"
Offer 2-3 gentle follow-up prompts/questions that would help them go deeper and more specific in their letter (e.g. a specific memory, a specific way this person changed them). Keep it brief and warm, not clinical.`;
  }

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
    temperature: 0.8,
  });

  const aiResponse = response.choices[0]?.message?.content ?? "";

  const [row] = await db.insert(smGratitudeEntries).values({ mode, content, aiResponse }).returning();
  res.status(201).json(row);
});

export default router;
