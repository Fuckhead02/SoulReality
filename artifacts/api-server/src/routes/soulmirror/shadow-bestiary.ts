import { Router } from "express";
import { db, smShadowCreatures } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

router.get("/shadow-bestiary", async (_req, res) => {
  const creatures = await db.select().from(smShadowCreatures).orderBy(desc(smShadowCreatures.createdAt));
  res.json(creatures);
});

router.post("/shadow-bestiary/generate", async (req, res) => {
  const { aspect } = req.body as { aspect: string };
  if (!aspect?.trim()) { res.status(400).json({ error: "Aspect is required" }); return; }

  const prompt = `You are a Jungian shadow bestiary creator. The seeker has described this shadow aspect they wish to work with: "${aspect}"

Create a mythical creature that embodies and personifies this shadow aspect. The creature holds this energy, but also contains a hidden gift within it.

Respond with ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "name": "unique mythical creature name (2-3 words)",
  "creatureType": "one of: Dragon, Serpent, Wolf, Raven, Panther, Phoenix, Whale, Siren, Titan, Sphinx, Chimera, Wraith",
  "appearance": "vivid 2-sentence description of the creature's appearance",
  "backstory": "2-sentence origin story explaining why this creature holds the shadow energy",
  "gift": "the hidden gift or power this shadow creature is protecting (1 sentence)",
  "emoji": "single emoji representing the creature",
  "color": "hex color code that captures the creature's energy (dark/moody but beautiful)"
}`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 400,
    temperature: 0.9,
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  let data: Record<string, string>;
  try {
    data = JSON.parse(raw);
  } catch {
    data = { name: "Unknown Shadow", creatureType: "Dragon", appearance: "A mysterious form in the dark.", backstory: "Born from hidden pain.", gift: "Hidden strength.", emoji: "🐉", color: "#7c3aed" };
  }

  const [creature] = await db.insert(smShadowCreatures).values({
    aspect: aspect.trim(),
    name: data.name ?? "Shadow Creature",
    creatureType: data.creatureType ?? "Dragon",
    appearance: data.appearance ?? "",
    backstory: data.backstory ?? "",
    gift: data.gift ?? "",
    emoji: data.emoji ?? "🐉",
    color: data.color ?? "#7c3aed",
    integrated: false,
  }).returning();

  res.status(201).json(creature);
});

router.patch("/shadow-bestiary/:id/integrate", async (req, res) => {
  const id = Number(req.params.id);
  const [updated] = await db.update(smShadowCreatures).set({ integrated: true }).where(eq(smShadowCreatures.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/shadow-bestiary/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db.delete(smShadowCreatures).where(eq(smShadowCreatures.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.status(204).end();
});

export default router;
