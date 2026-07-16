import { Router } from "express";
import { db, smDreams } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

router.get("/dreams", async (_req, res) => {
  const rows = await db.select().from(smDreams).orderBy(desc(smDreams.createdAt));
  res.json(rows);
});

router.post("/dreams", async (req, res) => {
  const { dreamText, emotions, lifeContext, dreamTag } = req.body as {
    dreamText: string;
    emotions?: string | null;
    lifeContext?: string | null;
    dreamTag?: string | null;
  };

  const prompt = `You are a Jungian dream analyst for SoulMirror. Interpret this dream using Jungian dream analysis.

Dream: "${dreamText}"
${emotions ? `Emotions felt: ${emotions}` : ""}
${lifeContext ? `Current life context: ${lifeContext}` : ""}
${dreamTag ? `The dreamer marked this as: ${dreamTag}` : ""}

Write a beautiful, poetic interpretation covering: key symbols and their archetypal meanings, archetypal themes present, any shadow elements, personal meaning given the life context, and 1-2 concrete integration suggestions for waking life. 4-5 short paragraphs, evocative but grounded language.`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 800,
    temperature: 0.85,
  });

  const interpretation = response.choices[0]?.message?.content ?? "The dream keeps its secrets today. Try again soon.";

  const [row] = await db
    .insert(smDreams)
    .values({
      dreamText,
      emotions: emotions ?? null,
      lifeContext: lifeContext ?? null,
      dreamTag: dreamTag ?? null,
      interpretation,
    })
    .returning();

  res.status(201).json(row);
});

router.delete("/dreams/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db.delete(smDreams).where(eq(smDreams.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Dream not found" });
    return;
  }
  res.status(204).end();
});

export default router;
