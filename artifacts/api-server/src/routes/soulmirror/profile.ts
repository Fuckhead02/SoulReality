import { Router } from "express";
import { db, smProfiles } from "@workspace/db";
import { asc } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/profile", async (_req, res) => {
  const [profile] = await db
    .select()
    .from(smProfiles)
    .orderBy(asc(smProfiles.id))
    .limit(1);
  res.json(profile ?? { id: 0, birthDate: null, birthTime: null, birthPlace: null, sunSign: null, soulSeason: null, burningQuestion: null });
});

router.put("/profile", async (req, res) => {
  const { birthDate, birthTime, birthPlace, sunSign, soulSeason, burningQuestion } = req.body;

  const existing = await db
    .select()
    .from(smProfiles)
    .orderBy(asc(smProfiles.id))
    .limit(1);

  if (existing.length === 0) {
    const [profile] = await db
      .insert(smProfiles)
      .values({ birthDate, birthTime, birthPlace, sunSign, soulSeason, burningQuestion })
      .returning();
    res.json(profile);
  } else {
    const [profile] = await db
      .update(smProfiles)
      .set({
        birthDate: birthDate ?? null,
        birthTime: birthTime ?? null,
        birthPlace: birthPlace ?? null,
        sunSign: sunSign ?? null,
        soulSeason: soulSeason ?? null,
        burningQuestion: burningQuestion ?? null,
        updatedAt: sql`now()`,
      })
      .where(sql`id = ${existing[0]!.id}`)
      .returning();
    res.json(profile);
  }
});

export default router;
