import { Router } from "express";
import { db, smSoulContracts } from "@workspace/db";
import { desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

router.get("/soul-contract", async (_req, res) => {
  const rows = await db.select().from(smSoulContracts).orderBy(desc(smSoulContracts.createdAt));
  res.json(rows);
});

router.post("/soul-contract", async (req, res) => {
  const { recurringPatterns, deepestDesires, greatestFears, meantToDo } = req.body as {
    recurringPatterns: string;
    deepestDesires: string;
    greatestFears: string;
    meantToDo: string;
  };

  const prompt = `You are a Soul Contract synthesist for SoulMirror. Someone shared:

Recurring life patterns: "${recurringPatterns}"
Deepest desires: "${deepestDesires}"
Greatest fears: "${greatestFears}"
What they feel they're meant to do: "${meantToDo}"

Synthesize this into a poetic, personalized Soul Contract. Respond ONLY with strict JSON, no markdown, in this shape:
{
  "primaryLesson": "one sentence naming the core lesson their soul is here to learn",
  "coreGift": "one sentence naming the gift they are here to share with others",
  "recurringChallenge": "one sentence naming the challenge that keeps reappearing until integrated",
  "missionStatement": "a poetic 3-4 sentence soul mission statement, written in first person, that ties all of the above together"
}`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 700,
    temperature: 0.88,
    response_format: { type: "json_object" },
  });

  let parsed: { primaryLesson: string; coreGift: string; recurringChallenge: string; missionStatement: string };
  try {
    parsed = JSON.parse(response.choices[0]?.message?.content ?? "{}");
  } catch {
    parsed = {
      primaryLesson: "To trust the unfolding, even without certainty.",
      coreGift: "The gift of presence for others in their hardest moments.",
      recurringChallenge: "Learning to receive as generously as you give.",
      missionStatement: "I am here to walk gently through uncertainty, offering what steadiness I have to those beside me, and to remember that I too am allowed to be held.",
    };
  }

  const [row] = await db
    .insert(smSoulContracts)
    .values({
      answers: JSON.stringify({ recurringPatterns, deepestDesires, greatestFears, meantToDo }),
      ...parsed,
    })
    .returning();

  res.status(201).json(row);
});

export default router;
