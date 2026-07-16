import { Router } from "express";
import { db, smGriefPlants } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router = Router();

const PLANT_TYPES = ["rose", "willow", "lotus", "oak", "lily", "vine", "fern", "iris"];
const PLANT_COLORS = ["#7c3aed", "#db2777", "#0891b2", "#059669", "#d97706", "#dc2626", "#6d28d9", "#0284c7"];

router.get("/grief-garden", async (_req, res) => {
  const plants = await db.select().from(smGriefPlants).orderBy(desc(smGriefPlants.createdAt));
  res.json(plants);
});

router.post("/grief-garden", async (req, res) => {
  const { name, description } = req.body;
  if (!name?.trim() || !description?.trim()) { res.status(400).json({ error: "Name and description required" }); return; }
  const idx = Math.floor(Math.random() * PLANT_TYPES.length);
  const [plant] = await db.insert(smGriefPlants).values({
    name: name.trim(),
    description: description.trim(),
    plantType: PLANT_TYPES[idx]!,
    color: PLANT_COLORS[idx]!,
    growthStage: 0,
    waterings: 0,
    lastWatered: null,
  }).returning();
  res.status(201).json(plant);
});

router.post("/grief-garden/:id/water", async (req, res) => {
  const id = Number(req.params.id);
  const plant = await db.query.smGriefPlants.findFirst({ where: eq(smGriefPlants.id, id) });
  if (!plant) { res.status(404).json({ error: "Plant not found" }); return; }
  const newWaterings = plant.waterings + 1;
  const newGrowth = Math.min(5, Math.floor(newWaterings / 3));
  const [updated] = await db.update(smGriefPlants).set({
    waterings: newWaterings,
    growthStage: newGrowth,
    lastWatered: sql`now()`,
  }).where(eq(smGriefPlants.id, id)).returning();
  res.json(updated);
});

router.delete("/grief-garden/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db.delete(smGriefPlants).where(eq(smGriefPlants.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.status(204).end();
});

export default router;
