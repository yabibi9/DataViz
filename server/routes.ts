import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertProjectSchema, 
  insertRiskMetricSchema, 
  insertPortfolioInvestmentSchema,
  insertBlendedFinanceSchema,
  insertInvestorProfileSchema,
  insertAnalyticsDataSchema,
  insertReportSchema,
  insertNetworkConnectionSchema,
  insertMarketDataSchema,
  insertAlertSettingSchema
} from "@shared/schema";
import swaggerUi from "swagger-ui-express";
import { openAPISpec } from "../src/server/swagger";
import { WebSocketServer } from "ws";
import { liveDataService } from "./services/liveDataService";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // API Documentation
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openAPISpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'AfroRisk Solutions API',
  }));

  // Enhanced endpoints with production features
  
  // Dashboard routes
  app.get("/api/dashboard/:period?", async (req, res) => {
    try {
      const period = req.params.period || '30d';
      const projects = await storage.getProjects();
      const metrics = await storage.getRiskMetrics();
      
      const totalInvestments = 2.4; // Simulated B
      const portfolioCompanies = 45;
      const avgRiskScore = 7.8;
      
      const dashboardData = {
        stats: {
          totalProjects: projects.length,
          totalInvestments: totalInvestments.toString(),
          portfolioCompanies: portfolioCompanies,
          avgRiskScore: avgRiskScore.toString()
        },
        period
      };
      
      res.json(dashboardData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });

  // Portfolio endpoints for unified pages
  app.get("/api/portfolio/:period?", async (req, res) => {
    try {
      const period = req.params.period || '1y';
      const portfolioData = {
        totalValue: "12.4",
        activeInvestments: "23", 
        totalReturns: "16.7",
        riskScore: "7.2",
        period
      };
      res.json(portfolioData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio data" });
    }
  });

  app.get("/api/portfolio/investments", async (req, res) => {
    try {
      const investments = [];
      res.json(investments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch investments" });
    }
  });

  app.get("/api/portfolio/performance/:period", async (req, res) => {
    try {
      const performance = { period: req.params.period };
      res.json(performance);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch performance" });
    }
  });

  // Analytics endpoints for unified pages  
  app.get("/api/analytics/:tab/:country/:sector/:timeframe", async (req, res) => {
    try {
      const { tab, country, sector, timeframe } = req.params;
      const analyticsData = {
        marketCap: "847",
        activeProjects: "1,247", 
        avgReturns: "14.2",
        riskScore: "7.6",
        tab,
        country,
        sector,
        timeframe
      };
      res.json(analyticsData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics data" });
    }
  });

  app.get("/api/live-market-data", async (req, res) => {
    try {
      const liveData = {
        connected: true,
        lastUpdated: new Date().toISOString(),
        marketStatus: "OPEN"
      };
      res.json(liveData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch live market data" });
    }
  });

  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const { country, sector, search, featured, limit } = req.query;
      
      let projects = await storage.getProjects();
      
      if (country && country !== 'all') {
        projects = await storage.getProjectsByCountry(country as string);
      }
      
      if (sector && sector !== 'all') {
        projects = projects.filter(p => p.sector.toLowerCase() === (sector as string).toLowerCase());
      }
      
      if (search) {
        projects = await storage.searchProjects(search as string);
      }

      if (featured === 'true') {
        projects = projects.filter(p => p.stage === "Investment Ready");
      }

      if (limit) {
        projects = projects.slice(0, parseInt(limit as string));
      }
      
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedProject = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedProject);
      res.status(201).json(project);
    } catch (error) {
      res.status(400).json({ error: "Invalid project data" });
    }
  });

  // Risk metrics routes
  app.get("/api/risk-metrics", async (req, res) => {
    try {
      const metrics = await storage.getRiskMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch risk metrics" });
    }
  });

  app.patch("/api/risk-metrics/:category", async (req, res) => {
    try {
      const updates = req.body;
      const metric = await storage.updateRiskMetric(req.params.category, updates);
      if (!metric) {
        return res.status(404).json({ error: "Risk metric not found" });
      }
      res.json(metric);
    } catch (error) {
      res.status(500).json({ error: "Failed to update risk metric" });
    }
  });

  // Portfolio routes
  app.get("/api/portfolio/:userId", async (req, res) => {
    try {
      const investments = await storage.getPortfolioInvestments(req.params.userId);
      res.json(investments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  app.post("/api/portfolio", async (req, res) => {
    try {
      const validatedInvestment = insertPortfolioInvestmentSchema.parse(req.body);
      const investment = await storage.createPortfolioInvestment(validatedInvestment);
      res.status(201).json(investment);
    } catch (error) {
      res.status(400).json({ error: "Invalid investment data" });
    }
  });

  // Market data summary
  app.get("/api/market-data", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      const metrics = await storage.getRiskMetrics();
      
      const totalFunding = projects.reduce((sum, project) => {
        const amount = parseFloat(project.fundingRequired.replace(/[$M]/g, ''));
        return sum + amount;
      }, 0);

      const marketData = {
        totalProjects: projects.length,
        totalFunding: `$${(totalFunding / 1000).toFixed(1)}B`,
        avgRiskReduction: "35%",
        successfulMatches: 89,
        countriesActive: Array.from(new Set(projects.map(p => p.country))).length,
        investorNetwork: 1450
      };
      
      res.json(marketData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  // Enhanced Portfolio Management Routes
  app.patch("/api/portfolio/:id", async (req, res) => {
    try {
      const investment = await storage.updatePortfolioInvestment(req.params.id, req.body);
      if (!investment) {
        return res.status(404).json({ error: "Investment not found" });
      }
      res.json(investment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update investment" });
    }
  });

  // Blended Finance Routes
  app.get("/api/blended-finance", async (req, res) => {
    try {
      const opportunities = await storage.getBlendedFinanceOpportunities();
      res.json(opportunities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blended finance opportunities" });
    }
  });

  app.get("/api/blended-finance/project/:projectId", async (req, res) => {
    try {
      const opportunity = await storage.getBlendedFinanceByProject(req.params.projectId);
      if (!opportunity) {
        return res.status(404).json({ error: "Blended finance opportunity not found" });
      }
      res.json(opportunity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blended finance opportunity" });
    }
  });

  app.post("/api/blended-finance", async (req, res) => {
    try {
      const validatedData = insertBlendedFinanceSchema.parse(req.body);
      const opportunity = await storage.createBlendedFinance(validatedData);
      res.status(201).json(opportunity);
    } catch (error) {
      res.status(400).json({ error: "Invalid blended finance data" });
    }
  });

  // Investor Profile Routes
  app.get("/api/investor-profiles", async (req, res) => {
    try {
      const profiles = await storage.getInvestorProfiles();
      res.json(profiles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch investor profiles" });
    }
  });

  app.get("/api/investor-profiles/:userId", async (req, res) => {
    try {
      const profile = await storage.getInvestorProfile(req.params.userId);
      if (!profile) {
        return res.status(404).json({ error: "Investor profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch investor profile" });
    }
  });

  app.post("/api/investor-profiles", async (req, res) => {
    try {
      const validatedProfile = insertInvestorProfileSchema.parse(req.body);
      const profile = await storage.createInvestorProfile(validatedProfile);
      res.status(201).json(profile);
    } catch (error) {
      res.status(400).json({ error: "Invalid investor profile data" });
    }
  });

  app.patch("/api/investor-profiles/:userId", async (req, res) => {
    try {
      const profile = await storage.updateInvestorProfile(req.params.userId, req.body);
      if (!profile) {
        return res.status(404).json({ error: "Investor profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to update investor profile" });
    }
  });

  app.get("/api/projects/:projectId/matches", async (req, res) => {
    try {
      const matches = await storage.matchInvestorsToProject(req.params.projectId);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to find investor matches" });
    }
  });

  // Enhanced Analytics Routes
  app.get("/api/analytics", async (req, res) => {
    try {
      const { dataType, country, sector } = req.query;
      const filters = { 
        dataType: dataType as string, 
        country: country as string, 
        sector: sector as string 
      };
      const analytics = await storage.getAnalyticsData(filters);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics data" });
    }
  });

  app.post("/api/analytics", async (req, res) => {
    try {
      const validatedData = insertAnalyticsDataSchema.parse(req.body);
      const analytics = await storage.createAnalyticsData(validatedData);
      res.status(201).json(analytics);
    } catch (error) {
      res.status(400).json({ error: "Invalid analytics data" });
    }
  });

  app.get("/api/analytics/market-summary", async (req, res) => {
    try {
      const summary = await storage.getMarketSummary();
      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market summary" });
    }
  });

  app.get("/api/analytics/sector-performance", async (req, res) => {
    try {
      const performance = await storage.getSectorPerformance();
      res.json(performance);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sector performance" });
    }
  });

  app.get("/api/analytics/risk-analysis", async (req, res) => {
    try {
      const analysis = await storage.getRiskAnalysis();
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch risk analysis" });
    }
  });

  // Advanced Analytics endpoints for institutional module
  app.get("/api/analytics/advanced/:tab/:country/:sector/:timeframe", (req, res) => {
    const { tab, country, sector, timeframe } = req.params;
    res.json({
      marketCap: "847",
      activeProjects: "1,247", 
      avgReturns: "14.2",
      riskScore: "7.6",
      readinessScore: "87",
      policyStabilityIndex: "72",
      dataFreshness: "94",
      esgAssuranceLevel: "Reviewed",
      tab,
      country,
      sector,
      timeframe
    });
  });

  // Project Screener endpoint
  app.get("/api/projects/screener", (req, res) => {
    res.json([
      {
        id: "kenya-solar-1",
        title: "Kenya Solar Farm Development",
        country: "Kenya",
        sector: "Renewable Energy",
        stage: "Investment Ready",
        ticketSize: "$45M",
        expectedIRR: "14.2%",
        riskGrade: "A-",
        flags: ["Data-Vetted", "Hedge Available", "Permits In-Hand"],
        dataVetted: true,
        blendedFinance: false,
        hedgeAvailable: true,
        permitsInHand: true
      },
      {
        id: "ghana-agri-1",
        title: "Ghana AgriTech Processing Hub",
        country: "Ghana",
        sector: "Agriculture", 
        stage: "Development",
        ticketSize: "$28M",
        expectedIRR: "16.8%",
        riskGrade: "B+",
        flags: ["Blended-Finance Fit", "Data-Vetted"],
        dataVetted: true,
        blendedFinance: true,
        hedgeAvailable: false,
        permitsInHand: false
      }
    ]);
  });

  // Risk Assessment endpoint
  app.get("/api/risk-assessment/:country/:sector", (req, res) => {
    const { country, sector } = req.params;
    res.json({
      afroRiskRating: 78,
      subScores: {
        countryRisk: 85,
        sectorRisk: 78,
        counterpartyRisk: 92,
        constructionRisk: 74,
        fxLiquidityRisk: 68,
        legalPermits: 89,
        esgSafeguards: 81,
        dataQuality: 94
      },
      blendedFinanceImpact: {
        baseWACC: 8.2,
        blendedWACC: 6.1,
        baseDSCR: 1.42,
        blendedDSCR: 1.67
      },
      country,
      sector
    });
  });

  // Policy Tracker endpoint
  app.get("/api/policy-tracker/:country", (req, res) => {
    const { country } = req.params;
    res.json({
      policyStabilityIndex: 72,
      outlook: "Stable",
      recentEvents: [
        {
          date: "2025-01-15",
          country: "Kenya",
          type: "Tariff Change",
          description: "Solar FiT increased to $0.12/kWh (+8%)",
          impact: "Positive",
          source: "Energy Regulatory Commission"
        },
        {
          date: "2025-01-08", 
          country: "Nigeria",
          type: "FX Regulation",
          description: "New repatriation guidelines for renewable energy projects",
          impact: "Neutral",
          source: "Central Bank of Nigeria"
        }
      ],
      country
    });
  });

  // FX Data endpoint
  app.get("/api/fx-data", (req, res) => {
    res.json({
      rates: [
        { pair: "USD/NGN", spot: "461.25", change: "-0.8%", vol: "12.3%" },
        { pair: "USD/KES", spot: "127.45", change: "+0.3%", vol: "8.7%" },
        { pair: "USD/GHS", spot: "12.85", change: "-1.2%", vol: "15.2%" },
        { pair: "USD/RWF", spot: "1,285", change: "+0.1%", vol: "6.1%" }
      ],
      hedgeCalculator: {
        coverageRatio: 75,
        hedgeCost: 2.3,
        hedgedDSCR: 1.52
      }
    });
  });

  // Reports Routes
  app.get("/api/reports", async (req, res) => {
    try {
      const { userId } = req.query;
      const reports = await storage.getReports(userId as string);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getReport(req.params.id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  app.post("/api/reports", async (req, res) => {
    try {
      const validatedReport = insertReportSchema.parse(req.body);
      const report = await storage.createReport(validatedReport);
      res.status(201).json(report);
    } catch (error) {
      res.status(400).json({ error: "Invalid report data" });
    }
  });

  app.patch("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.updateReport(req.params.id, req.body);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to update report" });
    }
  });

  app.delete("/api/reports/:id", async (req, res) => {
    try {
      const success = await storage.deleteReport(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete report" });
    }
  });

  // Investor Network Routes
  app.get("/api/network/:userId/connections", async (req, res) => {
    try {
      const connections = await storage.getNetworkConnections(req.params.userId);
      res.json(connections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch network connections" });
    }
  });

  app.post("/api/network/connections", async (req, res) => {
    try {
      const validatedConnection = insertNetworkConnectionSchema.parse(req.body);
      const connection = await storage.createNetworkConnection(validatedConnection);
      res.status(201).json(connection);
    } catch (error) {
      res.status(400).json({ error: "Invalid connection data" });
    }
  });

  app.patch("/api/network/connections/:id", async (req, res) => {
    try {
      const connection = await storage.updateNetworkConnection(req.params.id, req.body);
      if (!connection) {
        return res.status(404).json({ error: "Connection not found" });
      }
      res.json(connection);
    } catch (error) {
      res.status(500).json({ error: "Failed to update connection" });
    }
  });

  app.get("/api/network/:userId/suggestions", async (req, res) => {
    try {
      const suggestions = await storage.getSuggestedConnections(req.params.userId);
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch connection suggestions" });
    }
  });

  // Market Data Routes
  app.get("/api/market-data/live", async (req, res) => {
    try {
      const { symbols } = req.query;
      const symbolsArray = symbols ? (symbols as string).split(',') : undefined;
      const marketData = await storage.getMarketData(symbolsArray);
      res.json(marketData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch live market data" });
    }
  });

  app.post("/api/market-data", async (req, res) => {
    try {
      const validatedData = insertMarketDataSchema.parse(req.body);
      const marketData = await storage.createMarketData(validatedData);
      res.status(201).json(marketData);
    } catch (error) {
      res.status(400).json({ error: "Invalid market data" });
    }
  });

  app.get("/api/market-data/fx-rates", async (req, res) => {
    try {
      const fxRates = await storage.getLatestFxRates();
      res.json(fxRates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch FX rates" });
    }
  });

  app.get("/api/market-data/commodities", async (req, res) => {
    try {
      const commodities = await storage.getCommodityPrices();
      res.json(commodities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch commodity prices" });
    }
  });

  // Alert Management Routes
  app.get("/api/alerts/:userId", async (req, res) => {
    try {
      const alerts = await storage.getAlertSettings(req.params.userId);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.post("/api/alerts", async (req, res) => {
    try {
      const validatedAlert = insertAlertSettingSchema.parse(req.body);
      const alert = await storage.createAlertSetting(validatedAlert);
      res.status(201).json(alert);
    } catch (error) {
      res.status(400).json({ error: "Invalid alert data" });
    }
  });

  app.patch("/api/alerts/:id", async (req, res) => {
    try {
      const alert = await storage.updateAlertSetting(req.params.id, req.body);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      res.status(500).json({ error: "Failed to update alert" });
    }
  });

  app.delete("/api/alerts/:id", async (req, res) => {
    try {
      const success = await storage.deleteAlertSetting(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete alert" });
    }
  });

  app.get("/api/alerts/check/:userId", async (req, res) => {
    try {
      const triggeredAlerts = await storage.checkAlerts();
      const userAlerts = triggeredAlerts.filter(alert => alert.userId === req.params.userId);
      res.json(userAlerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to check alerts" });
    }
  });

  // Export functionality
  app.get("/api/export/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const { format = 'json' } = req.query;
      
      let data: any;
      
      switch (type) {
        case 'projects':
          data = await storage.getProjects();
          break;
        case 'analytics':
          data = await storage.getAnalyticsData();
          break;
        case 'portfolio':
          const { userId } = req.query;
          data = userId ? await storage.getPortfolioInvestments(userId as string) : [];
          break;
        case 'market-summary':
          data = await storage.getMarketSummary();
          break;
        case 'sector-performance':
          data = await storage.getSectorPerformance();
          break;
        default:
          return res.status(400).json({ error: "Invalid export type" });
      }

      if (format === 'csv') {
        // Convert to CSV format
        const csv = convertToCSV(data);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${type}.csv"`);
        res.send(csv);
      } else {
        res.json(data);
      }
    } catch (error) {
      res.status(500).json({ error: "Export failed" });
    }
  });

  // Advanced Research Analytics Routes
  app.get("/api/research/imf-data", async (req, res) => {
    try {
      const { indicators } = req.query;
      const indicatorArray = indicators ? (indicators as string).split(',') : undefined;
      const data = await liveDataService.getIMFData(indicatorArray);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch IMF data" });
    }
  });

  app.get("/api/research/worldbank-data", async (req, res) => {
    try {
      const { indicators } = req.query;
      const indicatorArray = indicators ? (indicators as string).split(',') : undefined;
      const data = await liveDataService.getWorldBankData(indicatorArray);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch World Bank data" });
    }
  });

  app.get("/api/research/afdb-data", async (req, res) => {
    try {
      const data = await liveDataService.getAfDBData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AfDB data" });
    }
  });

  app.get("/api/research/un-data", async (req, res) => {
    try {
      const data = await liveDataService.getUNData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch UN data" });
    }
  });

  app.get("/api/research/market-intelligence", async (req, res) => {
    try {
      const intelligence = await liveDataService.getMarketIntelligence();
      res.json(intelligence);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate market intelligence" });
    }
  });

  app.get("/api/research/country-analysis/:countryCode", async (req, res) => {
    try {
      const { countryCode } = req.params;
      const [imfData, worldBankData, unData] = await Promise.all([
        liveDataService.getIMFData(),
        liveDataService.getWorldBankData(),
        liveDataService.getUNData()
      ]);

      const countryAnalysis = {
        country: countryCode,
        lastUpdated: new Date().toISOString(),
        macroeconomic: imfData.countries?.find((c: any) => c.countryCode === countryCode.toUpperCase()),
        development: worldBankData.developmentIndicators?.find((c: any) => c.country.toLowerCase().includes(countryCode.toLowerCase())),
        sustainability: unData.sdgProgress?.map((goal: any) => ({
          goal: goal.goal,
          progress: goal.countries[Object.keys(goal.countries).find(country => 
            country.toLowerCase().includes(countryCode.toLowerCase())
          ) || ''] || 0
        })),
        investmentRecommendation: calculateCountryRating(countryCode)
      };

      res.json(countryAnalysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze country data" });
    }
  });

  app.get("/api/research/sector-deep-dive/:sector", async (req, res) => {
    try {
      const { sector } = req.params;
      const intelligence = await liveDataService.getMarketIntelligence();
      
      const sectorAnalysis = {
        sector,
        lastUpdated: new Date().toISOString(),
        marketSize: calculateSectorMarketSize(sector),
        growthProjection: intelligence.forecasting,
        riskProfile: intelligence.riskAssessment,
        competitiveAnalysis: generateCompetitiveAnalysis(sector),
        investmentThesis: generateInvestmentThesis(sector),
        keyMetrics: generateSectorMetrics(sector)
      };

      res.json(sectorAnalysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze sector data" });
    }
  });

  app.get("/api/research/esg-analysis", async (req, res) => {
    try {
      const unData = await liveDataService.getUNData();
      const worldBankData = await liveDataService.getWorldBankData();
      
      const esgAnalysis = {
        lastUpdated: new Date().toISOString(),
        environmental: {
          climateRisk: 'HIGH',
          renewableTransition: 78.3,
          carbonIntensity: 0.45,
          naturalCapital: 'DECLINING'
        },
        social: {
          povertyReduction: unData.sdgProgress?.[0]?.africaProgress || 45.2,
          education: unData.sdgProgress?.[3]?.africaProgress || 62.1,
          healthcare: unData.sdgProgress?.[2]?.africaProgress || 58.9,
          genderEquality: 67.4
        },
        governance: {
          corruption: 'MODERATE_RISK',
          ruleOfLaw: 68.2,
          transparency: 71.5,
          regulatoryQuality: 65.8
        },
        overallScore: 69.7,
        trend: 'IMPROVING',
        recommendations: generateESGRecommendations()
      };

      res.json(esgAnalysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate ESG analysis" });
    }
  });

  // Helper functions for advanced analytics
  function calculateCountryRating(countryCode: string): any {
    const ratings: { [key: string]: any } = {
      'NGA': { rating: 'B+', outlook: 'POSITIVE', confidence: 78.2 },
      'KEN': { rating: 'B+', outlook: 'STABLE', confidence: 82.1 },
      'GHA': { rating: 'B', outlook: 'POSITIVE', confidence: 74.5 },
      'RWA': { rating: 'A-', outlook: 'POSITIVE', confidence: 85.7 }
    };
    return ratings[countryCode.toUpperCase()] || { rating: 'B', outlook: 'STABLE', confidence: 70.0 };
  }

  function calculateSectorMarketSize(sector: string): any {
    const marketSizes: { [key: string]: any } = {
      'renewable-energy': { size: 15.7, currency: 'USD', unit: 'billions', growth: 22.3 },
      'agriculture': { size: 8.9, currency: 'USD', unit: 'billions', growth: 12.1 },
      'infrastructure': { size: 42.3, currency: 'USD', unit: 'billions', growth: 8.7 },
      'technology': { size: 12.4, currency: 'USD', unit: 'billions', growth: 31.2 }
    };
    return marketSizes[sector.toLowerCase()] || { size: 5.0, currency: 'USD', unit: 'billions', growth: 15.0 };
  }

  function generateCompetitiveAnalysis(sector: string): any {
    return {
      marketConcentration: 'FRAGMENTED',
      competitiveIntensity: 'HIGH',
      barrierToEntry: 'MODERATE',
      switchingCosts: 'LOW',
      supplierPower: 'MODERATE'
    };
  }

  function generateInvestmentThesis(sector: string): any {
    return {
      thesis: `Strong fundamentals driven by demographic trends and infrastructure gaps`,
      keyDrivers: ['population_growth', 'urbanization', 'digital_adoption'],
      risks: ['regulatory_uncertainty', 'currency_volatility', 'execution_risk'],
      timeHorizon: '3-5 years',
      expectedReturn: '15-22%'
    };
  }

  function generateSectorMetrics(sector: string): any {
    return {
      revenue: { value: 2.3, unit: 'billions', growth: 18.7 },
      profitability: { margin: 22.1, trend: 'improving' },
      efficiency: { score: 78.4, benchmark: 85.0 },
      innovation: { index: 71.2, trend: 'accelerating' }
    };
  }

  function generateESGRecommendations(): string[] {
    return [
      'Prioritize renewable energy investments for environmental impact',
      'Focus on financial inclusion projects for social benefit',
      'Engage with transparent, well-governed institutions',
      'Implement robust ESG monitoring and reporting frameworks'
    ];
  }

  // Helper function for CSV conversion
  function convertToCSV(data: any[]): string {
    if (!data.length) return '';
    
    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    const csvRows = data.map(row => 
      headers.map(header => {
        const value = row[header];
        return typeof value === 'object' ? JSON.stringify(value) : value;
      }).join(',')
    );
    
    return [csvHeaders, ...csvRows].join('\n');
  }

  const httpServer = createServer(app);
  
  // Setup WebSocket server for live data
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const connections = new Set<any>();

  wss.on('connection', (ws) => {
    connections.add(ws);
    console.log(`WebSocket connected. Total: ${connections.size}`);
    
    // Send initial data source status
    ws.send(JSON.stringify({
      type: 'connection',
      timestamp: new Date().toISOString(),
      dataStatus: {
        fx: { live: false, source: 'SIMULATED' },
        news: { live: false, source: 'SIMULATED' },
        risk: { live: false, source: 'SIMULATED' }
      }
    }));

    ws.on('close', () => {
      connections.delete(ws);
      console.log(`WebSocket disconnected. Total: ${connections.size}`);
    });
    
    ws.on('error', (error: Error) => {
      console.error('WebSocket error:', error);
      connections.delete(ws);
    });
  });

  // Broadcast live updates
  const broadcast = (data: any) => {
    connections.forEach((ws) => {
      if (ws.readyState === 1) { // WebSocket.OPEN
        ws.send(JSON.stringify(data));
      }
    });
  };

  // Simulate live data updates for development
  setInterval(() => {
    broadcast({
      type: 'fx_update',
      timestamp: new Date().toISOString(),
      source: 'SIMULATED',
      data: {
        pair: 'USDNGN',
        rate: 1650 + (Math.random() - 0.5) * 50,
        change: (Math.random() - 0.5) * 2
      }
    });
  }, 30000);

  // AfroRisk Proprietary Rating System
  app.get("/api/research/afrorisk-rating/:country/:sector", async (req, res) => {
    try {
      const { country, sector } = req.params;
      const projectData = {
        expectedIRR: 15.2,
        dscr: 1.35,
        debtEquityRatio: 0.65,
        contractYears: 15,
        offtakerRating: 75,
        paymentScore: 82,
        technologyMaturity: 0.85,
        marketSize: 250,
        demandGrowth: 8.5,
        competitors: 4,
        environmentalScore: 85,
        socialScore: 78,
        governanceScore: 73
      };

      const { AfroRiskRatingEngine } = await import('./services/afroRiskRating');
      const rating = AfroRiskRatingEngine.calculateCompositeRating(country, sector, projectData);
      
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        rating,
        disclaimer: 'AfroRisk Rating is proprietary to AfroRisk Solutions. Methodology available to institutional clients.'
      });
    } catch (error) {
      res.status(500).json({ error: 'Rating calculation failed', details: error.message });
    }
  });

  return httpServer;
}
