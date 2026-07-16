import { Router } from "express";
import { db, smSynchronicities } from "@workspace/db";
import { eq, desc, gte, sql } from "drizzle-orm";

const router = Router();

router.get("/synchronicities", async (_req, res) => {
  const entries = await db.select().from(smSynchronicities).orderBy(desc(smSynchronicities.createdAt));
  res.json(entries);
});

router.post("/synchronicities", async (req, res) => {
  const { category, description, details, symbol } = req.body;
  const [entry] = await db.insert(smSynchronicities).values({
    category: category ?? "other",
    description,
    details: details ?? null,
    symbol: symbol ?? null,
  }).returning();
  res.status(201).json(entry);
});

router.delete("/synchronicities/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db.delete(smSynchronicities).where(eq(smSynchronicities.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.status(204).end();
});

router.get("/synchronicities/patterns", async (_req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const rows = await db.select({
    category: smSynchronicities.category,
    count: sql<number>`cast(count(*) as int)`,
  }).from(smSynchronicities)
    .where(gte(smSynchronicities.createdAt, thirtyDaysAgo))
    .groupBy(smSynchronicities.category);
  res.json(rows);
});

export default router;
