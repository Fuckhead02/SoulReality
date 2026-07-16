import { Router } from "express";
import { db, smRelationshipProfiles, smRelationshipAnalyses } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

const SIGN_RANGES: Array<{ sign: string; start: [number, number]; end: [number, number] }> = [
  { sign: "Capricorn", start: [1, 1], end: [1, 19] },
  { sign: "Aquarius", start: [1, 20], end: [2, 18] },
  { sign: "Pisces", start: [2, 19], end: [3, 20] },
  { sign: "Aries", start: [3, 21], end: [4, 19] },
  { sign: "Taurus", start: [4, 20], end: [5, 20] },
  { sign: "Gemini", start: [5, 21], end: [6, 20] },
  { sign: "Cancer", start: [6, 21], end: [7, 22] },
  { sign: "Leo", start: [7, 23], end: [8, 22] },
  { sign: "Virgo", start: [8, 23], end: [9, 22] },
  { sign: "Libra", start: [9, 23], end: [10, 22] },
  { sign: "Scorpio", start: [10, 23], end: [11, 21] },
  { sign: "Sagittarius", start: [11, 22], end: [12, 21] },
  { sign: "Capricorn", start: [12, 22], end: [12, 31] },
];

function sunSignFor(birthDate: string): string {
  const [, m, d] = birthDate.split("-").map(Number);
  const found = SIGN_RANGES.find(
    (r) =>
      (m === r.start[0] && d >= r.start[1]) || (m === r.end[0] && d <= r.end[1])
  );
  return found?.sign ?? "Unknown";
}

const ATTACHMENT_QUESTIONS = [
  "I find it easy to get close to others.",
  "I worry that partners don't really love me.",
  "I prefer not to depend on others.",
  "I get uncomfortable when someone gets too emotionally close.",
  "I worry about being abandoned.",
  "I'm comfortable sharing my feelings with people I trust.",
  "I often wonder if my partner truly cares about me.",
  "I'd rather handle problems on my own than ask for help.",
  "I feel secure in my close relationships.",
  "I sometimes push people away when I'm afraid of getting hurt.",
];

function scoreAttachment(answers: number[]): string {
  // Each answer 1-5. Odd indices (0,5,8) lean secure; (1,4,6) lean anxious; (2,3,7,9) lean avoidant.
  const secure = (answers[0] ?? 3) + (answers[5] ?? 3) + (answers[8] ?? 3);
  const anxious = (answers[1] ?? 3) + (answers[4] ?? 3) + (answers[6] ?? 3);
  const avoidant = (answers[2] ?? 3) + (answers[3] ?? 3) + (answers[7] ?? 3) + (answers[9] ?? 3);
  const scores = { Secure: secure, Anxious: anxious, Avoidant: avoidant / (4 / 3) };
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

router.get("/relationship-mirror/profiles", async (_req, res) => {
  const rows = await db.select().from(smRelationshipProfiles);
  res.json(rows);
});

router.post("/relationship-mirror/profiles", async (req, res) => {
  const { name, birthDate, relationshipType } = req.body as { name: string; birthDate: string; relationshipType: string };
  const [row] = await db.insert(smRelationshipProfiles).values({ name, birthDate, relationshipType }).returning();
  res.status(201).json(row);
});

router.put("/relationship-mirror/profiles/:id/quiz", async (req, res) => {
  const id = Number(req.params.id);
  const { answers } = req.body as { answers: number[] };
  const attachmentStyle = scoreAttachment(answers);
  const [row] = await db
    .update(smRelationshipProfiles)
    .set({ attachmentAnswers: JSON.stringify(answers), attachmentStyle })
    .where(eq(smRelationshipProfiles.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }
  res.json(row);
});

router.get("/relationship-mirror/analyses", async (_req, res) => {
  const rows = await db.select().from(smRelationshipAnalyses);
  res.json(rows);
});

router.post("/relationship-mirror/analyses", async (req, res) => {
  const { profileAId, profileBId } = req.body as { profileAId: number; profileBId: number };

  const [profileA] = await db.select().from(smRelationshipProfiles).where(eq(smRelationshipProfiles.id, profileAId));
  const [profileB] = await db.select().from(smRelationshipProfiles).where(eq(smRelationshipProfiles.id, profileBId));
  if (!profileA || !profileB) {
    res.status(404).json({ error: "One or both profiles not found" });
    return;
  }

  const signA = sunSignFor(profileA.birthDate);
  const signB = sunSignFor(profileB.birthDate);
  const synastryNotes = `${profileA.name} (${signA} Sun) & ${profileB.name} (${signB} Sun) — relationship type: ${profileB.relationshipType}.`;

  const prompt = `You are a synastry and relationship dynamics guide for SoulMirror. Analyze the relationship between two people:

Person A: ${profileA.name}, Sun sign ${signA}, attachment style: ${profileA.attachmentStyle ?? "unknown"}.
Person B: ${profileB.name}, Sun sign ${signB}, attachment style: ${profileB.attachmentStyle ?? "unknown"}.
Relationship type: ${profileB.relationshipType}.

Write a warm, insightful relationship analysis covering: communication patterns between these sun signs and attachment styles, core strengths of the pairing, growth areas/friction points, and what each person mirrors back to the other (in the Jungian sense — what they activate or reflect in each other). 4-5 short paragraphs. Speak with compassion, not judgment.`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 800,
    temperature: 0.85,
  });

  const analysis = response.choices[0]?.message?.content ?? "The mirror is quiet today. Try again soon.";

  const [row] = await db
    .insert(smRelationshipAnalyses)
    .values({ profileAId, profileBId, synastryNotes, analysis })
    .returning();

  res.status(201).json(row);
});

export default router;
