import { Router } from "express";
import { db, smArchetypeResults } from "@workspace/db";
import { desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

const ARCHETYPES = [
  "The Innocent", "The Orphan", "The Hero", "The Caregiver", "The Explorer",
  "The Rebel", "The Lover", "The Creator", "The Jester", "The Sage",
  "The Magician", "The Ruler",
];

router.get("/archetype-quiz", async (_req, res) => {
  const rows = await db.select().from(smArchetypeResults).orderBy(desc(smArchetypeResults.createdAt));
  res.json(rows);
});

router.post("/archetype-quiz", async (req, res) => {
  // answers: array of 20 archetype names (one chosen per question)
  const { answers } = req.body as { answers: string[] };

  const tally = new Map<string, number>();
  for (const a of answers) {
    if (ARCHETYPES.includes(a)) tally.set(a, (tally.get(a) ?? 0) + 1);
  }
  const sorted = [...tally.entries()].sort((a, b) => b[1] - a[1]);
  const topArchetypes = sorted.slice(0, 3).map(([name]) => name);
  const scores = Object.fromEntries(sorted);

  const prompt = `You are a Jungian archetype guide for SoulMirror. Someone's quiz results show their top 3 archetypes, in order: ${topArchetypes.join(", ")}.

Write a detailed, warm profile covering: what each of these 3 archetypes means for them individually, the shadow side of each archetype (what it looks like unintegrated), a growth path for working with each, and how these 3 archetypes interact and sometimes conflict within them. 5-6 paragraphs.`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 900,
    temperature: 0.85,
  });

  const profile = response.choices[0]?.message?.content ?? "The archetypes are silent today. Try again soon.";

  const [row] = await db
    .insert(smArchetypeResults)
    .values({
      scores: JSON.stringify(scores),
      topArchetypes: JSON.stringify(topArchetypes),
      profile,
    })
    .returning();

  res.status(201).json(row);
});

export default router;
