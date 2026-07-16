import { Router } from "express";
import { db, smSoundBaths } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.get("/soundbath", async (_req, res) => {
  const rows = await db.select().from(smSoundBaths).orderBy(desc(smSoundBaths.createdAt));
  res.json(rows);
});

router.post("/soundbath", async (req, res) => {
  const { frequency, durationMinutes, natureSound, feltNote } = req.body as {
    frequency: number;
    durationMinutes: number;
    natureSound?: string | null;
    feltNote?: string | null;
  };
  const [row] = await db
    .insert(smSoundBaths)
    .values({
      frequency,
      durationMinutes,
      natureSound: natureSound ?? null,
      feltNote: feltNote ?? null,
    })
    .returning();
  res.status(201).json(row);
});

export default router;
