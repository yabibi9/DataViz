import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertRiskMetricSchema, insertPortfolioInvestmentSchema } from "@shared/schema";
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
