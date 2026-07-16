import { Router } from "express";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

router.post("/oracle/interpret", async (req, res) => {
  const { cards, spread, question, profileSnapshot } = req.body as {
    cards: Array<{ name: string; keywords: string[]; reversed: boolean }>;
    spread: string;
    question?: string;
    profileSnapshot?: string;
  };

  const cardList = cards.map((c, i) => `Position ${i + 1} (${spread === "three" ? ["Past", "Present", "Future"][i] : spread === "five" ? ["Situation", "Challenge", "Hidden", "Advice", "Outcome"][i] : "Core"}): ${c.name} ${c.reversed ? "(Reversed)" : ""} — Keywords: ${c.keywords.join(", ")}`).join("\n");

  const profileCtx = profileSnapshot ? `\n\nSeeker's profile: ${profileSnapshot}` : "";
  const questionCtx = question ? `\nSeeker's question: "${question}"` : "";

  const prompt = `You are the SoulMirror Oracle — a mystical guide who interprets sacred cards with depth, poetry, and Jungian wisdom. You speak in luminous, metaphorical language.

The seeker has drawn these cards for a ${spread} spread:
${cardList}
${questionCtx}${profileCtx}

Provide a beautiful, integrated reading. Don't interpret each card separately — weave them together into a cohesive narrative. Use poetic language. Reference Jungian archetypes, spiritual traditions, and deep psychological insight. Be specific, not generic. 3-4 paragraphs maximum.`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 600,
    temperature: 0.88,
  });

  res.json({ interpretation: response.choices[0]?.message?.content ?? "The cards speak in silence today." });
});

export default router;
