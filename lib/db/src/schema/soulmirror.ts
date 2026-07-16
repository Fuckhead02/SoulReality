import { pgTable, serial, text, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const smSessions = pgTable("sm_sessions", {
  id: serial("id").primaryKey(),
  guideId: text("guide_id"),
  isCouncil: boolean("is_council").notNull().default(false),
  title: text("title"),
  moonPhase: text("moon_phase"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmSessionSchema = createInsertSchema(smSessions).omit({ id: true, createdAt: true });
export type SmSession = typeof smSessions.$inferSelect;
export type InsertSmSession = z.infer<typeof insertSmSessionSchema>;

export const smMessages = pgTable("sm_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => smSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  guideId: text("guide_id"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmMessageSchema = createInsertSchema(smMessages).omit({ id: true, createdAt: true });
export type SmMessage = typeof smMessages.$inferSelect;
export type InsertSmMessage = z.infer<typeof insertSmMessageSchema>;

export const smJournalEntries = pgTable("sm_journal_entries", {
  id: serial("id").primaryKey(),
  entryType: text("entry_type").notNull().default("reflection"),
  title: text("title").notNull(),
  content: text("content").notNull(),
  guideId: text("guide_id"),
  sessionId: integer("session_id"),
  emotionalWeather: text("emotional_weather"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmJournalEntrySchema = createInsertSchema(smJournalEntries).omit({ id: true, createdAt: true });
export type SmJournalEntry = typeof smJournalEntries.$inferSelect;
export type InsertSmJournalEntry = z.infer<typeof insertSmJournalEntrySchema>;

export const smProfiles = pgTable("sm_profiles", {
  id: serial("id").primaryKey(),
  birthDate: text("birth_date"),
  birthTime: text("birth_time"),
  birthPlace: text("birth_place"),
  sunSign: text("sun_sign"),
  soulSeason: text("soul_season"),
  burningQuestion: text("burning_question"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmProfileSchema = createInsertSchema(smProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export type SmProfile = typeof smProfiles.$inferSelect;
export type InsertSmProfile = z.infer<typeof insertSmProfileSchema>;

// Synchronicity Tracker
export const smSynchronicities = pgTable("sm_synchronicities", {
  id: serial("id").primaryKey(),
  category: text("category").notNull().default("other"),
  description: text("description").notNull(),
  details: text("details"),
  symbol: text("symbol"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmSynchronicitySchema = createInsertSchema(smSynchronicities).omit({ id: true, createdAt: true });
export type SmSynchronicity = typeof smSynchronicities.$inferSelect;
export type InsertSmSynchronicity = z.infer<typeof insertSmSynchronicitySchema>;

// Shadow Bestiary
export const smShadowCreatures = pgTable("sm_shadow_creatures", {
  id: serial("id").primaryKey(),
  aspect: text("aspect").notNull(),
  name: text("name").notNull(),
  creatureType: text("creature_type").notNull(),
  appearance: text("appearance").notNull(),
  backstory: text("backstory").notNull(),
  gift: text("gift").notNull(),
  emoji: text("emoji").notNull().default("🐉"),
  color: text("color").notNull().default("#7c3aed"),
  integrated: boolean("integrated").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmShadowCreatureSchema = createInsertSchema(smShadowCreatures).omit({ id: true, createdAt: true });
export type SmShadowCreature = typeof smShadowCreatures.$inferSelect;
export type InsertSmShadowCreature = z.infer<typeof insertSmShadowCreatureSchema>;

// Grief Garden
export const smGriefPlants = pgTable("sm_grief_plants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  plantType: text("plant_type").notNull().default("flower"),
  color: text("color").notNull().default("#7c3aed"),
  growthStage: integer("growth_stage").notNull().default(0),
  lastWatered: timestamp("last_watered", { withTimezone: true }),
  waterings: integer("waterings").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmGriefPlantSchema = createInsertSchema(smGriefPlants).omit({ id: true, createdAt: true });
export type SmGriefPlant = typeof smGriefPlants.$inferSelect;
export type InsertSmGriefPlant = z.infer<typeof insertSmGriefPlantSchema>;

// Mantra Generator
export const smMantras = pgTable("sm_mantras", {
  id: serial("id").primaryKey(),
  inputText: text("input_text").notNull(),
  shortMantra: text("short_mantra").notNull(),
  mediumMantra: text("medium_mantra").notNull(),
  longMantra: text("long_mantra").notNull(),
  explanation: text("explanation").notNull(),
  isFavorite: boolean("is_favorite").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmMantraSchema = createInsertSchema(smMantras).omit({ id: true, createdAt: true });
export type SmMantra = typeof smMantras.$inferSelect;
export type InsertSmMantra = z.infer<typeof insertSmMantraSchema>;

// Numeroscope (Numerology)
export const smNumerologyReports = pgTable("sm_numerology_reports", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  birthDate: text("birth_date").notNull(),
  lifePathNumber: integer("life_path_number").notNull(),
  destinyNumber: integer("destiny_number").notNull(),
  soulUrgeNumber: integer("soul_urge_number").notNull(),
  personalityNumber: integer("personality_number").notNull(),
  personalYearNumber: integer("personal_year_number").notNull(),
  narrative: text("narrative").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmNumerologyReportSchema = createInsertSchema(smNumerologyReports).omit({ id: true, createdAt: true });
export type SmNumerologyReport = typeof smNumerologyReports.$inferSelect;
export type InsertSmNumerologyReport = z.infer<typeof insertSmNumerologyReportSchema>;

// Sound Bath Sessions
export const smSoundBaths = pgTable("sm_sound_baths", {
  id: serial("id").primaryKey(),
  frequency: integer("frequency").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  natureSound: text("nature_sound"),
  feltNote: text("felt_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmSoundBathSchema = createInsertSchema(smSoundBaths).omit({ id: true, createdAt: true });
export type SmSoundBath = typeof smSoundBaths.$inferSelect;
export type InsertSmSoundBath = z.infer<typeof insertSmSoundBathSchema>;

// Relationship Mirror
export const smRelationshipProfiles = pgTable("sm_relationship_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  birthDate: text("birth_date").notNull(),
  relationshipType: text("relationship_type").notNull(),
  attachmentAnswers: text("attachment_answers"),
  attachmentStyle: text("attachment_style"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmRelationshipProfileSchema = createInsertSchema(smRelationshipProfiles).omit({ id: true, createdAt: true });
export type SmRelationshipProfile = typeof smRelationshipProfiles.$inferSelect;
export type InsertSmRelationshipProfile = z.infer<typeof insertSmRelationshipProfileSchema>;

export const smRelationshipAnalyses = pgTable("sm_relationship_analyses", {
  id: serial("id").primaryKey(),
  profileAId: integer("profile_a_id").notNull().references(() => smRelationshipProfiles.id, { onDelete: "cascade" }),
  profileBId: integer("profile_b_id").notNull().references(() => smRelationshipProfiles.id, { onDelete: "cascade" }),
  synastryNotes: text("synastry_notes").notNull(),
  analysis: text("analysis").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmRelationshipAnalysisSchema = createInsertSchema(smRelationshipAnalyses).omit({ id: true, createdAt: true });
export type SmRelationshipAnalysis = typeof smRelationshipAnalyses.$inferSelect;
export type InsertSmRelationshipAnalysis = z.infer<typeof insertSmRelationshipAnalysisSchema>;

// Gratitude Alchemy
export const smGratitudeEntries = pgTable("sm_gratitude_entries", {
  id: serial("id").primaryKey(),
  mode: text("mode").notNull(), // "daily" | "pain_to_gold" | "letter"
  content: text("content").notNull(),
  aiResponse: text("ai_response"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmGratitudeEntrySchema = createInsertSchema(smGratitudeEntries).omit({ id: true, createdAt: true });
export type SmGratitudeEntry = typeof smGratitudeEntries.$inferSelect;
export type InsertSmGratitudeEntry = z.infer<typeof insertSmGratitudeEntrySchema>;

// Dream Analyzer
export const smDreams = pgTable("sm_dreams", {
  id: serial("id").primaryKey(),
  dreamText: text("dream_text").notNull(),
  emotions: text("emotions"),
  lifeContext: text("life_context"),
  dreamTag: text("dream_tag"), // "recurring" | "nightmare" | "lucid" | "prophetic"
  interpretation: text("interpretation").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmDreamSchema = createInsertSchema(smDreams).omit({ id: true, createdAt: true });
export type SmDream = typeof smDreams.$inferSelect;
export type InsertSmDream = z.infer<typeof insertSmDreamSchema>;

// Archetype Quiz
export const smArchetypeResults = pgTable("sm_archetype_results", {
  id: serial("id").primaryKey(),
  scores: text("scores").notNull(),
  topArchetypes: text("top_archetypes").notNull(),
  profile: text("profile").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmArchetypeResultSchema = createInsertSchema(smArchetypeResults).omit({ id: true, createdAt: true });
export type SmArchetypeResult = typeof smArchetypeResults.$inferSelect;
export type InsertSmArchetypeResult = z.infer<typeof insertSmArchetypeResultSchema>;

// Soul Contract Generator
export const smSoulContracts = pgTable("sm_soul_contracts", {
  id: serial("id").primaryKey(),
  answers: text("answers").notNull(),
  primaryLesson: text("primary_lesson").notNull(),
  coreGift: text("core_gift").notNull(),
  recurringChallenge: text("recurring_challenge").notNull(),
  missionStatement: text("mission_statement").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSmSoulContractSchema = createInsertSchema(smSoulContracts).omit({ id: true, createdAt: true });
export type SmSoulContract = typeof smSoulContracts.$inferSelect;
export type InsertSmSoulContract = z.infer<typeof insertSmSoulContractSchema>;
