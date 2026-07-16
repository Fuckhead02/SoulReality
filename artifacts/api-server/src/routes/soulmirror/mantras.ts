import { Router } from "express";
import { db, smMantras } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

router.get("/mantras", async (_req, res) => {
  const rows = await db.select().from(smMantras).orderBy(desc(smMantras.createdAt));
  res.json(rows);
});

router.post("/mantras", async (req, res) => {
  const { inputText } = req.body as { inputText: string };

  const prompt = `You are a mantra-crafting guide for SoulMirror. Someone shares their current emotional state or struggle:
"${inputText}"

Generate exactly 3 personalized mantras and a brief explanation. Respond ONLY with strict JSON, no markdown, in this shape:
{
  "shortMantra": "3-5 words",
  "mediumMantra": "one full sentence",
  "longMantra": "a longer affirmation, 2-3 sentences",
  "explanation": "1-2 sentences on why these mantras were chosen for this person"
}`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 500,
    temperature: 0.85,
    response_format: { type: "json_object" },
  });

  let parsed: { shortMantra: string; mediumMantra: string; longMantra: string; explanation: string };
  try {
    parsed = JSON.parse(response.choices[0]?.message?.content ?? "{}");
  } catch {
    parsed = {
      shortMantra: "I am enough",
      mediumMantra: "I meet this moment with steady breath.",
      longMantra: "I am allowed to move slowly through this. My worth is not measured by how fast I heal.",
      explanation: "A gentle default while the mantra-weaver rests.",
    };
  }

  const [row] = await db
    .insert(smMantras)
    .values({
      inputText,
      shortMantra: parsed.shortMantra,
      mediumMantra: parsed.mediumMantra,
      longMantra: parsed.longMantra,
      explanation: parsed.explanation,
      isFavorite: false,
    })
    .returning();

  res.status(201).json(row);
});

router.put("/mantras/:id/favorite", async (req, res) => {
  const id = Number(req.params.id);
  const { isFavorite } = req.body as { isFavorite: boolean };
  const [row] = await db.update(smMantras).set({ isFavorite }).where(eq(smMantras.id, id)).returning();
  if (!row) {
    res.status(404).json({ error: "Mantra not found" });
    return;
  }
  res.json(row);
});

router.delete("/mantras/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db.delete(smMantras).where(eq(smMantras.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Mantra not found" });
    return;
  }
  res.status(204).end();
});

export default router;
