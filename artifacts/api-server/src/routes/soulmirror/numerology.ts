import { Router } from "express";
import { db, smNumerologyReports } from "@workspace/db";
import { desc } from "drizzle-orm";
import { openrouter } from "@workspace/integrations-openrouter-ai";

const router = Router();

function reduceNumber(n: number, keepMaster = true): number {
  while (n > 9 && !(keepMaster && (n === 11 || n === 22 || n === 33))) {
    n = String(n)
      .split("")
      .reduce((sum, d) => sum + Number(d), 0);
  }
  return n;
}

const LETTER_VALUES: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9,
  j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9,
  s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
};
const VOWELS = new Set(["a", "e", "i", "o", "u"]);

function letterSum(name: string, filter: (letter: string) => boolean): number {
  return name
    .toLowerCase()
    .split("")
    .filter((c) => /[a-z]/.test(c) && filter(c))
    .reduce((sum, c) => sum + LETTER_VALUES[c], 0);
}

router.get("/numerology", async (_req, res) => {
  const rows = await db.select().from(smNumerologyReports).orderBy(desc(smNumerologyReports.createdAt));
  res.json(rows);
});

router.post("/numerology", async (req, res) => {
  const { name, birthDate } = req.body as { name: string; birthDate: string };
  const [year, month, day] = birthDate.split("-").map(Number);

  const lifePathNumber = reduceNumber(
    reduceNumber(day, false) + reduceNumber(month, false) + reduceNumber(year, false)
  );
  const destinyNumber = reduceNumber(letterSum(name, () => true));
  const soulUrgeNumber = reduceNumber(letterSum(name, (c) => VOWELS.has(c)));
  const personalityNumber = reduceNumber(letterSum(name, (c) => !VOWELS.has(c)));

  const now = new Date();
  const personalYearNumber = reduceNumber(
    reduceNumber(day, false) + reduceNumber(month, false) + reduceNumber(now.getFullYear(), false)
  );

  const prompt = `You are a numerology synthesist for SoulMirror. Someone named "${name}" born ${birthDate} has these numbers:
- Life Path: ${lifePathNumber}
- Destiny: ${destinyNumber}
- Soul Urge: ${soulUrgeNumber}
- Personality: ${personalityNumber}
- Personal Year (current): ${personalYearNumber}

Write a cohesive, poetic 3-4 paragraph narrative weaving all five numbers into a story about this person's life journey, inner drives, outer expression, and what this year is asking of them. Speak directly to them as "you". Avoid generic horoscope language; be specific and grounded.`;

  const response = await openrouter.chat.completions.create({
    model: "openai/gpt-4o",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 700,
    temperature: 0.8,
  });

  const narrative = response.choices[0]?.message?.content ?? "The numbers are quiet today. Try again soon.";

  const [row] = await db
    .insert(smNumerologyReports)
    .values({
      name,
      birthDate,
      lifePathNumber,
      destinyNumber,
      soulUrgeNumber,
      personalityNumber,
      personalYearNumber,
      narrative,
    })
    .returning();

  res.status(201).json(row);
});

export default router;
