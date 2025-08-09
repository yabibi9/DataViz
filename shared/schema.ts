import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  userType: text("user_type").notNull().default("investor"), // investor, project-developer, analyst
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow()
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  sector: text("sector").notNull(),
  country: text("country").notNull(),
  fundingRequired: text("funding_required").notNull(),
  stage: text("stage").notNull(), // Investment Ready, Due Diligence, Structuring
  riskRating: text("risk_rating").notNull(),
  expectedReturn: text("expected_return").notNull(),
  timeline: text("timeline").notNull(),
  blendedFinance: boolean("blended_finance").default(false),
  impact: jsonb("impact").notNull(), // jobs, powerGenerated, co2Reduction, etc.
  progress: integer("progress").notNull().default(0),
  status: text("status").notNull().default("Under Review"), // Verified, Under Review, In Progress
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow()
});

export const riskMetrics = pgTable("risk_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // political, currency, regulatory, operational
  score: decimal("score", { precision: 3, scale: 1 }).notNull(),
  trend: text("trend").notNull(), // improving, stable, declining
  change: text("change").notNull(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const portfolioInvestments = pgTable("portfolio_investments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  projectId: varchar("project_id").notNull(),
  investmentAmount: decimal("investment_amount", { precision: 12, scale: 2 }).notNull(),
  investmentDate: timestamp("investment_date").defaultNow(),
  status: text("status").notNull().default("active") // active, completed, cancelled
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true
});

export const insertRiskMetricSchema = createInsertSchema(riskMetrics).omit({
  id: true,
  updatedAt: true
});

export const insertPortfolioInvestmentSchema = createInsertSchema(portfolioInvestments).omit({
  id: true,
  investmentDate: true
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertRiskMetric = z.infer<typeof insertRiskMetricSchema>;
export type RiskMetric = typeof riskMetrics.$inferSelect;
export type InsertPortfolioInvestment = z.infer<typeof insertPortfolioInvestmentSchema>;
export type PortfolioInvestment = typeof portfolioInvestments.$inferSelect;
