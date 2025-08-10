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

export async function registerRoutes(app: Express): Promise<Server> {
  
  // API Documentation
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openAPISpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'AfroRisk Solutions API',
  }));

  // Enhanced endpoints with production features
  // Project routes
  app.get("/api/projects", async (req, res) => {
    try {
      const { country, sector, search } = req.query;
      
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

  return httpServer;
}
