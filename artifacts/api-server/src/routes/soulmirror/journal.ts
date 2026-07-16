import { Router } from "express";
import { db, smJournalEntries } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/journal", async (_req, res) => {
  const entries = await db
    .select()
    .from(smJournalEntries)
    .orderBy(desc(smJournalEntries.createdAt));
  res.json(entries);
});

router.post("/journal", async (req, res) => {
  const { entryType, title, content, guideId, sessionId, emotionalWeather } = req.body;
  const [entry] = await db
    .insert(smJournalEntries)
    .values({
      entryType: entryType ?? "reflection",
      title,
      content,
      guideId: guideId ?? null,
      sessionId: sessionId ?? null,
      emotionalWeather: emotionalWeather ?? null,
    })
    .returning();
  res.status(201).json(entry);
});

router.delete("/journal/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db
    .delete(smJournalEntries)
    .where(eq(smJournalEntries.id, id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Journal entry not found" });
    return;
  }
  res.status(204).end();
});

export default router;
