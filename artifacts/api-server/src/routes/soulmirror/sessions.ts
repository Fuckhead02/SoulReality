import { Router } from "express";
import { db, smSessions, smMessages } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/sessions", async (_req, res) => {
  const sessions = await db
    .select()
    .from(smSessions)
    .orderBy(desc(smSessions.createdAt));
  res.json(sessions);
});

router.post("/sessions", async (req, res) => {
  const { guideId, isCouncil, title } = req.body;
  const [session] = await db
    .insert(smSessions)
    .values({ guideId: guideId ?? null, isCouncil: isCouncil ?? false, title: title ?? null })
    .returning();
  res.status(201).json(session);
});

router.get("/sessions/:id", async (req, res) => {
  const id = Number(req.params.id);
  const session = await db.query.smSessions.findFirst({
    where: eq(smSessions.id, id),
  });
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  const messages = await db
    .select()
    .from(smMessages)
    .where(eq(smMessages.sessionId, id))
    .orderBy(smMessages.createdAt);
  res.json({ ...session, messages });
});

router.delete("/sessions/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [deleted] = await db
    .delete(smSessions)
    .where(eq(smSessions.id, id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  res.status(204).end();
});

router.get("/sessions/:id/messages", async (req, res) => {
  const id = Number(req.params.id);
  const messages = await db
    .select()
    .from(smMessages)
    .where(eq(smMessages.sessionId, id))
    .orderBy(smMessages.createdAt);
  res.json(messages);
});

export default router;
