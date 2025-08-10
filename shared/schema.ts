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
  status: text("status").notNull().default("active"), // active, completed, cancelled
  expectedReturn: text("expected_return"),
  actualReturn: decimal("actual_return", { precision: 12, scale: 2 }),
  riskLevel: text("risk_level"), // low, medium, high
  notes: text("notes")
});

// Enhanced schemas for production features
export const blendedFinanceOpportunities = pgTable("blended_finance_opportunities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  grantFunding: decimal("grant_funding", { precision: 12, scale: 2 }),
  debtFinancing: decimal("debt_financing", { precision: 12, scale: 2 }),
  equityFinancing: decimal("equity_financing", { precision: 12, scale: 2 }),
  governmentIncentives: jsonb("government_incentives"),
  carbonCredits: decimal("carbon_credits", { precision: 10, scale: 2 }),
  impactMetrics: jsonb("impact_metrics"),
  minimumInvestment: decimal("minimum_investment", { precision: 12, scale: 2 }),
  maximumInvestment: decimal("maximum_investment", { precision: 12, scale: 2 }),
  tenure: integer("tenure"), // months
  createdAt: timestamp("created_at").defaultNow()
});

export const investorProfiles = pgTable("investor_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  profileType: text("profile_type").notNull(), // individual, institutional, family_office, pension_fund
  aum: decimal("aum", { precision: 15, scale: 2 }), // Assets Under Management
  investmentFocus: jsonb("investment_focus"), // sectors, regions, ticket_size
  riskAppetite: text("risk_appetite"), // conservative, moderate, aggressive
  esgCriteria: jsonb("esg_criteria"),
  portfolioAllocation: jsonb("portfolio_allocation"),
  complianceRequirements: jsonb("compliance_requirements"),
  preferredCurrencies: jsonb("preferred_currencies"),
  minimumTicketSize: decimal("minimum_ticket_size", { precision: 12, scale: 2 }),
  maximumTicketSize: decimal("maximum_ticket_size", { precision: 12, scale: 2 }),
  geographicPreferences: jsonb("geographic_preferences"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const analyticsData = pgTable("analytics_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dataType: text("data_type").notNull(), // market_performance, risk_analysis, sector_trends
  country: text("country"),
  sector: text("sector"),
  timeframe: text("timeframe"), // daily, monthly, quarterly, yearly
  metrics: jsonb("metrics").notNull(),
  sourceUrls: jsonb("source_urls"),
  confidence: decimal("confidence", { precision: 5, scale: 2 }), // 0-100%
  lastUpdated: timestamp("last_updated").defaultNow(),
  isLive: boolean("is_live").default(false)
});

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  reportType: text("report_type").notNull(), // market_analysis, risk_assessment, portfolio_performance, sector_deep_dive
  description: text("description"),
  content: jsonb("content").notNull(),
  charts: jsonb("charts"), // chart configurations and data
  filters: jsonb("filters"), // applied filters
  generatedBy: varchar("generated_by").notNull(), // user id
  isPublic: boolean("is_public").default(false),
  tags: jsonb("tags"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const networkConnections = pgTable("network_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  initiatorId: varchar("initiator_id").notNull(),
  recipientId: varchar("recipient_id").notNull(),
  connectionType: text("connection_type").notNull(), // investor, developer, advisor, partner
  status: text("status").notNull().default("pending"), // pending, accepted, declined
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
  acceptedAt: timestamp("accepted_at")
});

export const marketData = pgTable("market_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dataPoint: text("data_point").notNull(), // fx_rates, commodity_prices, bond_yields, equity_indices
  symbol: text("symbol").notNull(), // USDNGN, BRENT, KE10Y, etc.
  value: decimal("value", { precision: 15, scale: 6 }).notNull(),
  previousValue: decimal("previous_value", { precision: 15, scale: 6 }),
  change: decimal("change", { precision: 10, scale: 6 }),
  changePercent: decimal("change_percent", { precision: 8, scale: 4 }),
  timestamp: timestamp("timestamp").defaultNow(),
  source: text("source"), // bloomberg, reuters, central_bank, etc.
  isLive: boolean("is_live").default(false)
});

export const alertSettings = pgTable("alert_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  alertType: text("alert_type").notNull(), // price_movement, risk_change, project_update, news
  targetId: varchar("target_id"), // project_id, symbol, etc.
  conditions: jsonb("conditions").notNull(), // threshold, direction, etc.
  isActive: boolean("is_active").default(true),
  lastTriggered: timestamp("last_triggered"),
  createdAt: timestamp("created_at").defaultNow()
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

export const insertBlendedFinanceSchema = createInsertSchema(blendedFinanceOpportunities).omit({
  id: true,
  createdAt: true
});

export const insertInvestorProfileSchema = createInsertSchema(investorProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertAnalyticsDataSchema = createInsertSchema(analyticsData).omit({
  id: true,
  lastUpdated: true
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertNetworkConnectionSchema = createInsertSchema(networkConnections).omit({
  id: true,
  createdAt: true,
  acceptedAt: true
});

export const insertMarketDataSchema = createInsertSchema(marketData).omit({
  id: true,
  timestamp: true
});

export const insertAlertSettingSchema = createInsertSchema(alertSettings).omit({
  id: true,
  lastTriggered: true,
  createdAt: true
});

// Base types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertRiskMetric = z.infer<typeof insertRiskMetricSchema>;
export type RiskMetric = typeof riskMetrics.$inferSelect;
export type InsertPortfolioInvestment = z.infer<typeof insertPortfolioInvestmentSchema>;
export type PortfolioInvestment = typeof portfolioInvestments.$inferSelect;

// Enhanced types for production features
export type InsertBlendedFinance = z.infer<typeof insertBlendedFinanceSchema>;
export type BlendedFinance = typeof blendedFinanceOpportunities.$inferSelect;
export type InsertInvestorProfile = z.infer<typeof insertInvestorProfileSchema>;
export type InvestorProfile = typeof investorProfiles.$inferSelect;
export type InsertAnalyticsData = z.infer<typeof insertAnalyticsDataSchema>;
export type AnalyticsData = typeof analyticsData.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertNetworkConnection = z.infer<typeof insertNetworkConnectionSchema>;
export type NetworkConnection = typeof networkConnections.$inferSelect;
export type InsertMarketData = z.infer<typeof insertMarketDataSchema>;
export type MarketData = typeof marketData.$inferSelect;
export type InsertAlertSetting = z.infer<typeof insertAlertSettingSchema>;
export type AlertSetting = typeof alertSettings.$inferSelect;
