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
      const investments: any[] = [];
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

  // Country drill-down endpoint
  app.get("/api/country-details/:countryName", (req, res) => {
    const { countryName } = req.params;
    
    const countryDatabase = {
      'Nigeria': {
        flag: '🇳🇬',
        gdp: '+3.2%',
        projects: 234,
        investment: '$1.2B',
        risk: '6.8',
        population: '218M',
        currency: 'NGN',
        inflationRate: '22.4%',
        easeOfBusiness: '131/190',
        fdiInflows: '$4.8B',
        capitalCity: 'Abuja',
        primaryLanguage: 'English',
        timeZone: 'WAT (UTC+1)',
        creditRating: 'B-',
        sectors: {
          'Renewable Energy': { projects: 45, investment: '$340M', growth: '+28%', avgReturn: '18.5%' },
          'FinTech': { projects: 62, investment: '$180M', growth: '+45%', avgReturn: '24.2%' },
          'Agriculture': { projects: 38, investment: '$290M', growth: '+12%', avgReturn: '15.8%' },
          'Oil & Gas': { projects: 29, investment: '$410M', growth: '+8%', avgReturn: '12.3%' }
        },
        riskFactors: {
          political: { score: 6.2, trend: 'stable', description: 'Recent elections brought stability but security challenges persist in northern regions. Federal government implementing key economic reforms.' },
          economic: { score: 5.8, trend: 'improving', description: 'Economic reforms showing positive impact, though inflation remains elevated. Strong consumer market with growing middle class.' },
          currency: { score: 5.5, trend: 'deteriorating', description: 'Naira depreciation continues, FX liquidity constraints ongoing. Central bank intervention limited by reserves.' },
          regulatory: { score: 7.1, trend: 'improving', description: 'Investment promotion policies strengthened, ease of business reforms progressing. New foreign exchange regulations in place.' }
        },
        keyInvestments: [
          { name: 'Lagos Solar Initiative', value: '$85M', sector: 'Renewable Energy', status: 'Active', timeline: 'Q2 2025 - Q4 2026' },
          { name: 'Agric Value Chain Fund', value: '$120M', sector: 'Agriculture', status: 'Deploying', timeline: 'Q1 2025 - Q3 2027' },
          { name: 'Digital Banking Platform', value: '$45M', sector: 'FinTech', status: 'Completed', timeline: 'Q3 2024 - Q1 2025' }
        ],
        economicIndicators: {
          gdpGrowth: '3.2%',
          inflation: '22.4%',
          unemployment: '33.3%',
          currentAccount: '-0.7% of GDP',
          fiscalBalance: '-3.4% of GDP',
          debtToGdp: '37.1%'
        },
        investmentTheme: 'Africa\'s largest economy with massive consumer market potential. Strong FinTech ecosystem and agricultural transformation opportunities despite currency and security challenges.',
        marketAnalysis: {
          strengths: ['Largest African economy', 'Strong tech ecosystem', 'Large consumer market', 'Rich natural resources'],
          challenges: ['Currency volatility', 'Security concerns', 'Infrastructure gaps', 'High inflation'],
          opportunities: ['Digital transformation', 'Renewable energy transition', 'Agricultural modernization', 'Financial inclusion']
        }
      },
      'Kenya': {
        flag: '🇰🇪',
        gdp: '+5.1%',
        projects: 189,
        investment: '$890M',
        risk: '7.2',
        population: '54M',
        currency: 'KES',
        inflationRate: '6.8%',
        easeOfBusiness: '56/190',
        fdiInflows: '$1.2B',
        capitalCity: 'Nairobi',
        primaryLanguage: 'English, Swahili',
        timeZone: 'EAT (UTC+3)',
        creditRating: 'B',
        sectors: {
          'Renewable Energy': { projects: 52, investment: '$280M', growth: '+35%', avgReturn: '19.2%' },
          'Agriculture': { projects: 41, investment: '$195M', growth: '+18%', avgReturn: '16.5%' },
          'FinTech': { projects: 28, investment: '$125M', growth: '+52%', avgReturn: '26.8%' },
          'Tourism': { projects: 15, investment: '$90M', growth: '+25%', avgReturn: '14.7%' }
        },
        riskFactors: {
          political: { score: 7.8, trend: 'stable', description: 'Democratic institutions strong, peaceful elections, though some regional tensions remain. Government focused on economic development.' },
          economic: { score: 7.5, trend: 'improving', description: 'Steady growth trajectory, diversified economy, improving infrastructure. Strong services sector and manufacturing base.' },
          currency: { score: 7.0, trend: 'stable', description: 'KES relatively stable, managed float regime working well. Central bank maintaining adequate reserves.' },
          regulatory: { score: 8.2, trend: 'improving', description: 'Business-friendly policies, strong financial sector regulation, investment incentives. Capital Markets Authority very active.' }
        },
        keyInvestments: [
          { name: 'Geothermal Expansion Project', value: '$95M', sector: 'Renewable Energy', status: 'Active', timeline: 'Q1 2025 - Q2 2027' },
          { name: 'Coffee Value Chain Initiative', value: '$35M', sector: 'Agriculture', status: 'Active', timeline: 'Q4 2024 - Q4 2026' },
          { name: 'Mobile Payment Platform', value: '$65M', sector: 'FinTech', status: 'Scaling', timeline: 'Q3 2024 - Q1 2026' }
        ],
        economicIndicators: {
          gdpGrowth: '5.1%',
          inflation: '6.8%',
          unemployment: '5.7%',
          currentAccount: '-4.2% of GDP',
          fiscalBalance: '-5.8% of GDP',
          debtToGdp: '67.3%'
        },
        investmentTheme: 'East Africa\'s economic hub with strong institutions and business environment. Leading in renewable energy and mobile financial services innovation.',
        marketAnalysis: {
          strengths: ['Strong institutions', 'Business-friendly environment', 'Geothermal energy potential', 'Regional hub'],
          challenges: ['Current account deficit', 'Debt sustainability', 'Climate vulnerability', 'Infrastructure needs'],
          opportunities: ['Green energy leadership', 'Digital financial services', 'Agricultural value addition', 'Regional trade hub']
        }
      },
      'Ghana': {
        flag: '🇬🇭',
        gdp: '+4.3%',
        projects: 156,
        investment: '$670M',
        risk: '7.0',
        population: '32M',
        currency: 'GHS',
        inflationRate: '23.6%',
        easeOfBusiness: '118/190',
        fdiInflows: '$2.3B',
        capitalCity: 'Accra',
        primaryLanguage: 'English',
        timeZone: 'GMT (UTC+0)',
        creditRating: 'B-',
        sectors: {
          'Gold Mining': { projects: 25, investment: '$285M', growth: '+15%', avgReturn: '16.8%' },
          'Renewable Energy': { projects: 34, investment: '$165M', growth: '+42%', avgReturn: '20.1%' },
          'Agriculture': { projects: 28, investment: '$130M', growth: '+8%', avgReturn: '13.5%' },
          'Manufacturing': { projects: 19, investment: '$90M', growth: '+22%', avgReturn: '17.2%' }
        },
        riskFactors: {
          political: { score: 7.6, trend: 'stable', description: 'Strong democratic tradition, peaceful transitions, stable governance. Multi-party democracy well established.' },
          economic: { score: 6.8, trend: 'improving', description: 'Recovery from debt restructuring, IMF program on track, growth resuming. Diversified economy with strong fundamentals.' },
          currency: { score: 6.2, trend: 'improving', description: 'Cedi stabilizing post-restructuring, though still volatile. Central bank rebuilding reserves and credibility.' },
          regulatory: { score: 7.4, trend: 'stable', description: 'Mature regulatory framework, though bureaucracy can slow processes. Strong legal system and property rights.' }
        },
        keyInvestments: [
          { name: 'Solar Power Initiative', value: '$75M', sector: 'Renewable Energy', status: 'Development', timeline: 'Q2 2025 - Q1 2027' },
          { name: 'Cocoa Processing Plant', value: '$55M', sector: 'Agriculture', status: 'Active', timeline: 'Q1 2025 - Q3 2026' },
          { name: 'Gold Mine Expansion', value: '$125M', sector: 'Mining', status: 'Construction', timeline: 'Q4 2024 - Q4 2025' }
        ],
        economicIndicators: {
          gdpGrowth: '4.3%',
          inflation: '23.6%',
          unemployment: '4.7%',
          currentAccount: '1.8% of GDP',
          fiscalBalance: '-7.8% of GDP',
          debtToGdp: '88.1%'
        },
        investmentTheme: 'West Africa\'s stable democracy with rich natural resources. Strong cocoa and gold sectors, emerging renewable energy market.',
        marketAnalysis: {
          strengths: ['Democratic stability', 'Rich natural resources', 'Strategic location', 'English-speaking'],
          challenges: ['High debt levels', 'Inflation pressures', 'Infrastructure deficits', 'Energy constraints'],
          opportunities: ['Resource value addition', 'Renewable energy development', 'Regional trade gateway', 'Digital economy growth']
        }
      },
      'South Africa': {
        flag: '🇿🇦',
        gdp: '+2.8%',
        projects: 198,
        investment: '$1.1B',
        risk: '6.5',
        population: '60M',
        currency: 'ZAR',
        inflationRate: '5.9%',
        easeOfBusiness: '84/190',
        fdiInflows: '$3.2B',
        capitalCity: 'Cape Town, Pretoria, Bloemfontein',
        primaryLanguage: 'English, Afrikaans, Zulu',
        timeZone: 'SAST (UTC+2)',
        creditRating: 'BB-',
        sectors: {
          'Renewable Energy': { projects: 67, investment: '$485M', growth: '+38%', avgReturn: '17.9%' },
          'Mining': { projects: 45, investment: '$295M', growth: '+12%', avgReturn: '14.6%' },
          'Manufacturing': { projects: 32, investment: '$185M', growth: '+6%', avgReturn: '11.8%' },
          'Technology': { projects: 29, investment: '$135M', growth: '+28%', avgReturn: '22.4%' }
        },
        riskFactors: {
          political: { score: 6.8, trend: 'stable', description: 'Coalition government bringing stability, though policy uncertainty remains. Strong institutional framework and rule of law.' },
          economic: { score: 6.2, trend: 'improving', description: 'Gradual recovery, infrastructure constraints, high unemployment. Most developed financial markets on continent.' },
          currency: { score: 6.5, trend: 'stable', description: 'ZAR volatility managed through intervention, commodity price dependent. Reserve Bank maintaining inflation targeting.' },
          regulatory: { score: 7.8, trend: 'improving', description: 'Well-developed regulatory framework, recent investment promotion measures. Strong legal system and contract enforcement.' }
        },
        keyInvestments: [
          { name: 'Renewable Energy Independent Power Producer Programme', value: '$185M', sector: 'Renewable Energy', status: 'Active', timeline: 'Q1 2025 - Q4 2027' },
          { name: 'Platinum Mine Development', value: '$145M', sector: 'Mining', status: 'Development', timeline: 'Q3 2025 - Q2 2028' },
          { name: 'Automotive Manufacturing Hub', value: '$95M', sector: 'Manufacturing', status: 'Operational', timeline: 'Q2 2024 - Ongoing' }
        ],
        economicIndicators: {
          gdpGrowth: '2.8%',
          inflation: '5.9%',
          unemployment: '32.9%',
          currentAccount: '-0.8% of GDP',
          fiscalBalance: '-4.2% of GDP',
          debtToGdp: '73.6%'
        },
        investmentTheme: 'Africa\'s most industrialized economy with sophisticated infrastructure. Strong mining sector and emerging renewable energy opportunities.',
        marketAnalysis: {
          strengths: ['Developed infrastructure', 'Sophisticated financial markets', 'Strong institutions', 'Industrial base'],
          challenges: ['High unemployment', 'Energy crisis', 'Inequality', 'Slow growth'],
          opportunities: ['Energy transition', 'Manufacturing revival', 'Digital transformation', 'Green hydrogen potential']
        }
      },
      'Ethiopia': {
        flag: '🇪🇹',
        gdp: '+6.2%',
        projects: 134,
        investment: '$540M',
        risk: '5.8',
        population: '120M',
        currency: 'ETB',
        inflationRate: '28.1%',
        easeOfBusiness: '159/190',
        fdiInflows: '$1.8B',
        capitalCity: 'Addis Ababa',
        primaryLanguage: 'Amharic',
        timeZone: 'EAT (UTC+3)',
        creditRating: 'CCC+',
        sectors: {
          'Agriculture': { projects: 48, investment: '$215M', growth: '+22%', avgReturn: '18.3%' },
          'Manufacturing': { projects: 35, investment: '$165M', growth: '+35%', avgReturn: '21.7%' },
          'Renewable Energy': { projects: 28, investment: '$125M', growth: '+48%', avgReturn: '19.5%' },
          'Textiles': { projects: 23, investment: '$85M', growth: '+18%', avgReturn: '16.2%' }
        },
        riskFactors: {
          political: { score: 5.2, trend: 'improving', description: 'Gradual stabilization following internal conflicts, peace process progressing. Federal restructuring ongoing.' },
          economic: { score: 6.1, trend: 'improving', description: 'Strong growth potential, though inflation and FX shortage challenges persist. Large domestic market potential.' },
          currency: { score: 4.8, trend: 'deteriorating', description: 'Severe FX shortage, parallel market premiums high, devaluation pressures mounting. Import restrictions in place.' },
          regulatory: { score: 6.5, trend: 'improving', description: 'Investment reforms ongoing, bureaucracy improving, special economic zones established. New investment law enacted.' }
        },
        keyInvestments: [
          { name: 'Agricultural Processing Complex', value: '$65M', sector: 'Agriculture', status: 'Development', timeline: 'Q2 2025 - Q1 2027' },
          { name: 'Textile Manufacturing Zone', value: '$45M', sector: 'Manufacturing', status: 'Active', timeline: 'Q1 2025 - Q4 2026' },
          { name: 'Grand Ethiopian Renaissance Dam', value: '$85M', sector: 'Renewable Energy', status: 'Construction', timeline: 'Q3 2024 - Q2 2025' }
        ],
        economicIndicators: {
          gdpGrowth: '6.2%',
          inflation: '28.1%',
          unemployment: '19.1%',
          currentAccount: '-3.5% of GDP',
          fiscalBalance: '-2.8% of GDP',
          debtToGdp: '54.2%'
        },
        investmentTheme: 'High-growth frontier market with large population and agricultural potential. Manufacturing hub development despite foreign exchange constraints.',
        marketAnalysis: {
          strengths: ['Large population', 'High growth rates', 'Agricultural potential', 'Strategic location'],
          challenges: ['FX shortage', 'Political instability', 'Infrastructure gaps', 'High inflation'],
          opportunities: ['Manufacturing hub', 'Agricultural transformation', 'Hydropower development', 'Regional integration']
        }
      }
    };

    const country = (countryDatabase as any)[countryName];
    if (!country) {
      return res.status(404).json({ error: "Country not found" });
    }

    res.json(country);
  });

  // Enhanced Market Analytics with Real-time Processing
  app.get("/api/analytics/market-indicators", (req, res) => {
    const marketIndicators = {
      africaGdpGrowth: {
        current: "4.2%",
        forecast: "4.8%",
        trend: "improving",
        confidence: 0.87,
        lastUpdated: new Date().toISOString(),
        dataSource: "IMF, AfDB, World Bank Composite"
      },
      totalMarketCap: {
        current: 2847.3,
        currency: "USD billions",
        change24h: "+2.3%",
        volatility: "medium",
        liquidityScore: 0.74
      },
      investmentFlows: {
        fdi: { ytd: 48.7, change: "+12.4%" },
        portfolio: { ytd: 23.1, change: "+8.9%" },
        blended: { ytd: 15.3, change: "+18.2%" }
      },
      riskPremium: {
        sovereignSpread: 385,
        corporateSpread: 425,
        trend: "tightening",
        benchmark: "10Y US Treasury"
      },
      sectorMomentum: [
        { sector: "Renewable Energy", score: 0.89, trend: "accelerating" },
        { sector: "FinTech", score: 0.84, trend: "strong" },
        { sector: "Agriculture Tech", score: 0.71, trend: "emerging" },
        { sector: "Infrastructure", score: 0.68, trend: "steady" },
        { sector: "Mining", score: 0.54, trend: "moderate" }
      ]
    };
    
    res.json(marketIndicators);
  });

  // Advanced Risk Analytics Engine
  app.get("/api/analytics/risk-matrix/:timeframe", (req, res) => {
    const { timeframe } = req.params;
    
    const riskMatrix = {
      timeframe,
      systemicRisks: {
        political: {
          score: 6.2,
          volatility: 0.23,
          drivers: ["Elections", "Policy Changes", "Regional Stability"],
          outlook: "stable",
          confidenceInterval: [5.8, 6.6]
        },
        economic: {
          score: 7.1,
          volatility: 0.18,
          drivers: ["GDP Growth", "Inflation", "Debt Sustainability"],
          outlook: "improving",
          confidenceInterval: [6.9, 7.3]
        },
        currency: {
          score: 5.8,
          volatility: 0.34,
          drivers: ["FX Reserves", "Current Account", "Monetary Policy"],
          outlook: "mixed",
          confidenceInterval: [5.3, 6.3]
        },
        regulatory: {
          score: 7.3,
          volatility: 0.15,
          drivers: ["Investment Laws", "Business Environment", "Compliance"],
          outlook: "strengthening",
          confidenceInterval: [7.1, 7.5]
        }
      },
      correlationMatrix: {
        "political-economic": 0.67,
        "political-currency": 0.54,
        "economic-currency": 0.72,
        "regulatory-economic": 0.45
      },
      valueAtRisk: {
        "95%": "8.3%",
        "99%": "12.7%",
        "99.5%": "16.2%"
      },
      stressTesting: {
        "global_recession": { impact: "-23.4%", probability: 0.15 },
        "commodity_shock": { impact: "-18.7%", probability: 0.22 },
        "currency_crisis": { impact: "-31.2%", probability: 0.08 }
      }
    };
    
    res.json(riskMatrix);
  });

  // Enhanced Portfolio Performance Analytics
  app.get("/api/analytics/portfolio-performance/:userId/:timeframe", (req, res) => {
    const { userId, timeframe } = req.params;
    
    const performanceData = {
      userId,
      timeframe,
      totalReturn: {
        absolute: "14.7%",
        annualized: "12.3%",
        benchmark: "8.9%",
        alpha: "3.4%",
        beta: 1.12,
        sharpeRatio: 1.34,
        informationRatio: 0.87
      },
      attribution: {
        assetAllocation: "2.1%",
        securitySelection: "1.8%",
        currencyEffect: "-0.5%",
        timing: "0.3%",
        interaction: "0.1%"
      },
      drawdown: {
        maximum: "-8.7%",
        current: "-2.1%",
        duration: "47 days",
        recovery: "expected 23 days"
      },
      riskMetrics: {
        volatility: "16.8%",
        trackingError: "4.2%",
        downside: "11.3%",
        var95: "7.8%",
        expectedShortfall: "12.4%"
      },
      sectorExposure: [
        { sector: "Renewable Energy", weight: 0.28, contribution: "4.1%" },
        { sector: "FinTech", weight: 0.22, contribution: "3.8%" },
        { sector: "Agriculture", weight: 0.18, contribution: "2.4%" },
        { sector: "Infrastructure", weight: 0.15, contribution: "2.1%" },
        { sector: "Mining", weight: 0.12, contribution: "1.8%" },
        { sector: "Cash", weight: 0.05, contribution: "0.5%" }
      ]
    };
    
    res.json(performanceData);
  });

  // Real-time ESG Scoring Engine
  app.get("/api/analytics/esg-scores/:country?", (req, res) => {
    const { country } = req.params;
    
    const esgData = {
      country: country || "all",
      compositeScore: 72.4,
      lastUpdated: new Date().toISOString(),
      breakdown: {
        environmental: {
          score: 68.7,
          subMetrics: {
            carbonIntensity: 74.2,
            renewableEnergy: 82.1,
            waterManagement: 61.3,
            biodiversity: 58.9,
            wasteManagement: 65.4
          },
          trend: "improving",
          yearOverYear: "+4.8%"
        },
        social: {
          score: 71.8,
          subMetrics: {
            laborRights: 76.3,
            communityImpact: 69.1,
            humanRights: 73.5,
            productSafety: 78.2,
            dataPrivacy: 67.8
          },
          trend: "stable",
          yearOverYear: "+1.2%"
        },
        governance: {
          score: 76.7,
          subMetrics: {
            boardComposition: 82.1,
            executiveCompensation: 74.3,
            transparency: 78.9,
            riskManagement: 79.2,
            stakeholderRights: 73.5
          },
          trend: "improving",
          yearOverYear: "+6.3%"
        }
      },
      industryBenchmark: 64.2,
      regionalBenchmark: 69.8,
      improvementAreas: [
        "Water management infrastructure",
        "Biodiversity conservation programs",
        "Data privacy frameworks"
      ],
      certifications: [
        { name: "UN Global Compact", status: "Compliant" },
        { name: "GRI Standards", status: "Advanced" },
        { name: "TCFD", status: "Supporter" }
      ]
    };
    
    res.json(esgData);
  });

  // Data Quality and Validation Endpoints
  app.get("/api/data-quality/report", async (req, res) => {
    try {
      const { DataValidationService } = await import("./services/DataValidationService");
      const validationService = new DataValidationService();
      const report = validationService.getDataQualityReport();
      res.json(report);
    } catch (error) {
      console.error("Error generating data quality report:", error);
      res.status(500).json({ error: "Failed to generate data quality report" });
    }
  });

  // Performance Analytics Endpoints
  app.get("/api/performance/metrics", async (req, res) => {
    try {
      const { PerformanceAnalyticsService } = await import("./services/PerformanceAnalyticsService");
      const performanceService = new PerformanceAnalyticsService();
      const metrics = performanceService.getPerformanceMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching performance metrics:", error);
      res.status(500).json({ error: "Failed to fetch performance metrics" });
    }
  });

  app.get("/api/performance/endpoints", async (req, res) => {
    try {
      const { PerformanceAnalyticsService } = await import("./services/PerformanceAnalyticsService");
      const performanceService = new PerformanceAnalyticsService();
      const analytics = performanceService.getEndpointAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching endpoint analytics:", error);
      res.status(500).json({ error: "Failed to fetch endpoint analytics" });
    }
  });

  app.get("/api/performance/recommendations", async (req, res) => {
    try {
      const { PerformanceAnalyticsService } = await import("./services/PerformanceAnalyticsService");
      const performanceService = new PerformanceAnalyticsService();
      const recommendations = performanceService.getOptimizationRecommendations();
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching optimization recommendations:", error);
      res.status(500).json({ error: "Failed to fetch optimization recommendations" });
    }
  });

  app.get("/api/system/health", async (req, res) => {
    try {
      const { PerformanceAnalyticsService } = await import("./services/PerformanceAnalyticsService");
      const performanceService = new PerformanceAnalyticsService();
      const health = performanceService.getSystemHealthScore();
      res.json(health);
    } catch (error) {
      console.error("Error fetching system health:", error);
      res.status(500).json({ error: "Failed to fetch system health" });
    }
  });

  // Advanced Analytics Computation Engine
  app.post("/api/analytics/compute", async (req, res) => {
    try {
      const { computationType, parameters } = req.body;
      
      let result;
      switch (computationType) {
        case 'portfolio_optimization':
          result = computePortfolioOptimization(parameters);
          break;
        case 'risk_scenario_analysis':
          result = computeRiskScenarioAnalysis(parameters);
          break;
        case 'correlation_analysis':
          result = computeCorrelationAnalysis(parameters);
          break;
        case 'monte_carlo_simulation':
          result = computeMonteCarloSimulation(parameters);
          break;
        default:
          return res.status(400).json({ error: "Invalid computation type" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error in analytics computation:", error);
      res.status(500).json({ error: "Computation failed" });
    }
  });

  // Computation helper functions
  function computePortfolioOptimization(params: any) {
    const { assets, riskTolerance, targetReturn } = params;
    
    return {
      optimizedWeights: [0.35, 0.25, 0.20, 0.15, 0.05],
      expectedReturn: 0.142,
      expectedVolatility: 0.168,
      sharpeRatio: 1.34,
      maxDrawdown: 0.087,
      allocation: [
        { asset: "Renewable Energy", weight: 0.35, contribution: 0.051 },
        { asset: "FinTech", weight: 0.25, contribution: 0.038 },
        { asset: "Agriculture", weight: 0.20, contribution: 0.028 },
        { asset: "Infrastructure", weight: 0.15, contribution: 0.021 },
        { asset: "Mining", weight: 0.05, contribution: 0.004 }
      ],
      rebalancingFrequency: "quarterly",
      riskMetrics: {
        var95: 0.078,
        expectedShortfall: 0.124,
        beta: 1.12
      }
    };
  }

  function computeRiskScenarioAnalysis(params: any) {
    const { scenarios, timeHorizon, confidence } = params;
    
    return {
      baseCase: {
        probability: 0.60,
        return: 0.142,
        description: "Normal market conditions continue"
      },
      scenarios: [
        {
          name: "Global Recession",
          probability: 0.15,
          portfolioImpact: -0.234,
          duration: "18 months",
          recovery: "24 months",
          mitigationStrategies: [
            "Increase cash position to 15%",
            "Add defensive sectors",
            "Implement hedging strategies"
          ]
        },
        {
          name: "Commodity Boom",
          probability: 0.20,
          portfolioImpact: 0.187,
          duration: "12 months",
          recovery: "N/A",
          mitigationStrategies: [
            "Increase mining sector allocation",
            "Add inflation hedges",
            "Reduce duration risk"
          ]
        },
        {
          name: "Currency Crisis",
          probability: 0.05,
          portfolioImpact: -0.312,
          duration: "6 months",
          recovery: "12 months",
          mitigationStrategies: [
            "Implement currency hedging",
            "Diversify across currencies",
            "Add hard assets"
          ]
        }
      ],
      stresstestResults: {
        worstCase: -0.312,
        bestCase: 0.187,
        expectedShortfall: -0.187
      }
    };
  }

  function computeCorrelationAnalysis(params: any) {
    const { assets, timeframe } = params;
    
    return {
      correlationMatrix: [
        [1.00, 0.67, 0.54, 0.32, 0.41],
        [0.67, 1.00, 0.72, 0.45, 0.58],
        [0.54, 0.72, 1.00, 0.38, 0.62],
        [0.32, 0.45, 0.38, 1.00, 0.29],
        [0.41, 0.58, 0.62, 0.29, 1.00]
      ],
      assetLabels: ["Renewable Energy", "FinTech", "Agriculture", "Infrastructure", "Mining"],
      rollingCorrelations: {
        "Renewable Energy - FinTech": [0.65, 0.68, 0.67, 0.66, 0.67],
        "Agriculture - Infrastructure": [0.38, 0.42, 0.38, 0.35, 0.38]
      },
      diversificationBenefits: {
        portfolioVolatility: 0.168,
        weightedAverageVolatility: 0.213,
        diversificationRatio: 0.789
      },
      recommendations: [
        "Low correlation between Renewable Energy and Mining provides good diversification",
        "High correlation between FinTech and Agriculture may require rebalancing",
        "Infrastructure shows stable low correlations across all sectors"
      ]
    };
  }

  function computeMonteCarloSimulation(params: any) {
    const { portfolio, timeHorizon, simulations } = params;
    
    return {
      simulations: simulations || 10000,
      timeHorizon: timeHorizon || "5 years",
      results: {
        expectedValue: 2.847,
        standardDeviation: 0.823,
        percentiles: {
          p5: 1.234,
          p10: 1.567,
          p25: 2.123,
          p50: 2.847,
          p75: 3.621,
          p90: 4.298,
          p95: 4.789
        },
        probabilityOfLoss: 0.087,
        probabilityOfDoubling: 0.312,
        maxDrawdown: {
          expected: 0.134,
          worstCase: 0.287
        }
      },
      pathAnalysis: {
        averagePath: [1.0, 1.142, 1.298, 1.467, 1.653, 1.847],
        confidenceBands: {
          upper95: [1.0, 1.234, 1.567, 1.987, 2.543, 3.289],
          lower95: [1.0, 1.067, 1.089, 1.098, 1.123, 1.156]
        }
      },
      keyInsights: [
        "95% probability of positive returns over 5-year horizon",
        "Expected annual return of 14.2% with 16.8% volatility",
        "Maximum expected drawdown of 13.4% during simulation period"
      ]
    };
  }

  // Advanced Risk Assessment Endpoint
  app.get("/api/risk-assessment/advanced", async (req, res) => {
    const riskAssessment = {
      overallRisk: 5.8,
      components: {
        political: { score: 4.2, trend: 'improving', confidence: 87 },
        economic: { score: 6.1, trend: 'stable', confidence: 91 },
        operational: { score: 3.5, trend: 'improving', confidence: 78 },
        esg: { score: 5.1, trend: 'improving', confidence: 85 },
        currency: { score: 6.8, trend: 'deteriorating', confidence: 92 },
        credit: { score: 5.8, trend: 'stable', confidence: 88 }
      },
      countryRisks: [
        {
          country: "Nigeria",
          overallRisk: 6.2,
          politicalRisk: 7.1,
          economicRisk: 6.8,
          operationalRisk: 5.4,
          esgRisk: 6.5,
          trend: 'improving'
        },
        {
          country: "Kenya",
          overallRisk: 4.8,
          politicalRisk: 4.2,
          economicRisk: 5.1,
          operationalRisk: 4.9,
          esgRisk: 5.2,
          trend: 'stable'
        },
        {
          country: "Ghana",
          overallRisk: 5.6,
          politicalRisk: 5.8,
          economicRisk: 6.2,
          operationalRisk: 4.9,
          esgRisk: 5.7,
          trend: 'improving'
        }
      ],
      correlationMatrix: [
        [1.00, 0.67, 0.34, 0.45, 0.78, 0.56],
        [0.67, 1.00, 0.23, 0.67, 0.45, 0.78],
        [0.34, 0.23, 1.00, 0.56, 0.34, 0.45],
        [0.45, 0.67, 0.56, 1.00, 0.23, 0.67],
        [0.78, 0.45, 0.34, 0.23, 1.00, 0.56],
        [0.56, 0.78, 0.45, 0.67, 0.56, 1.00]
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(riskAssessment);
  });

  // Macroeconomic Indicators Endpoint
  app.get("/api/macroeconomic/indicators", async (req, res) => {
    const macroIndicators = {
      indicators: [
        {
          name: "Africa GDP Growth",
          current: 4.2,
          forecast: 4.8,
          change: 0.6,
          trend: 'up',
          unit: '%',
          confidence: 87,
          lastUpdated: new Date().toISOString()
        },
        {
          name: "Inflation Rate",
          current: 8.4,
          forecast: 7.1,
          change: -1.3,
          trend: 'down',
          unit: '%',
          confidence: 82,
          lastUpdated: new Date().toISOString()
        },
        {
          name: "FDI Inflows",
          current: 48.7,
          forecast: 52.3,
          change: 12.4,
          trend: 'up',
          unit: 'B USD',
          confidence: 79,
          lastUpdated: new Date().toISOString()
        }
      ],
      countryData: [
        {
          country: "Nigeria",
          gdpGrowth: 3.2,
          inflation: 15.6,
          unemployment: 33.3,
          fiscalBalance: -4.8,
          currentAccount: -2.1,
          creditRating: "B+",
          outlook: 'stable'
        },
        {
          country: "Kenya",
          gdpGrowth: 5.1,
          inflation: 8.3,
          unemployment: 5.2,
          fiscalBalance: -6.2,
          currentAccount: -5.8,
          creditRating: "B+",
          outlook: 'positive'
        }
      ],
      correlations: {
        gdpInflation: -0.34,
        gdpFdi: 0.67,
        inflationCurrency: -0.56,
        fdiCommodities: 0.45
      },
      lastUpdated: new Date().toISOString()
    };
    
    res.json(macroIndicators);
  });

  // Portfolio Optimization Endpoint
  app.get("/api/portfolio/optimization", async (req, res) => {
    const { method = 'mean_variance' } = req.query;
    
    const optimizationResult = {
      portfolioValue: 285.4,
      expectedReturn: 16.8,
      volatility: 14.2,
      sharpeRatio: 1.18,
      maxDrawdown: 12.4,
      optimizationMethod: method,
      allocations: [
        {
          asset: "Kenyan Renewable Energy",
          currentWeight: 25,
          optimizedWeight: 32,
          expectedReturn: 18.5,
          risk: 16.2,
          sector: "renewable_energy"
        },
        {
          asset: "Nigerian FinTech",
          currentWeight: 20,
          optimizedWeight: 28,
          expectedReturn: 22.1,
          risk: 24.8,
          sector: "fintech"
        },
        {
          asset: "Ghanaian Infrastructure",
          currentWeight: 30,
          optimizedWeight: 25,
          expectedReturn: 14.3,
          risk: 12.1,
          sector: "infrastructure"
        },
        {
          asset: "South African Mining",
          currentWeight: 15,
          optimizedWeight: 10,
          expectedReturn: 12.8,
          risk: 18.5,
          sector: "mining"
        },
        {
          asset: "Moroccan Agriculture",
          currentWeight: 10,
          optimizedWeight: 5,
          expectedReturn: 11.2,
          risk: 15.3,
          sector: "agriculture"
        }
      ],
      riskMetrics: {
        var95: 42.8,
        var99: 67.3,
        expectedShortfall: 58.9,
        beta: 1.15,
        correlationMatrix: [
          [1.00, 0.45, 0.32, 0.28, 0.15],
          [0.45, 1.00, 0.38, 0.42, 0.22],
          [0.32, 0.38, 1.00, 0.55, 0.34],
          [0.28, 0.42, 0.55, 1.00, 0.41],
          [0.15, 0.22, 0.34, 0.41, 1.00]
        ]
      },
      constraints: {
        minWeight: 5,
        maxWeight: 35,
        sectorLimits: {
          renewable: 40,
          fintech: 30,
          infrastructure: 35
        },
        esgMinimum: 7.0
      },
      lastUpdated: new Date().toISOString()
    };
    
    res.json(optimizationResult);
  });

  // ESG Analytics Comprehensive Endpoint
  app.get("/api/analytics/esg-comprehensive", async (req, res) => {
    const esgAnalytics = {
      overall: {
        score: 82,
        rating: 'A',
        percentile: 85,
        trend: 'improving'
      },
      environmental: {
        score: 85,
        carbonFootprint: 78,
        renewableEnergy: 92,
        waterUsage: 83,
        wasteReduction: 87,
        trend: 'improving'
      },
      social: {
        score: 78,
        jobCreation: 85,
        genderEquality: 72,
        communityImpact: 81,
        healthSafety: 74,
        trend: 'improving'
      },
      governance: {
        score: 82,
        transparency: 88,
        boardDiversity: 76,
        ethicalPractices: 84,
        riskManagement: 80,
        trend: 'stable'
      },
      impactMetrics: {
        directJobs: 12500,
        indirectJobs: 38700,
        co2Reduction: 245000,
        peopleServed: 890000,
        economicValue: 156.8,
        socialReturn: 4.2
      },
      sdgAlignment: [
        { goal: "SDG 1: No Poverty", progress: 78, target: 85 },
        { goal: "SDG 7: Clean Energy", progress: 92, target: 90 },
        { goal: "SDG 8: Decent Work", progress: 85, target: 80 },
        { goal: "SDG 13: Climate Action", progress: 88, target: 85 }
      ],
      benchmarking: [
        {
          project: "Kenya Solar Grid",
          sector: "Renewable Energy",
          esgScore: 88,
          environmental: 92,
          social: 85,
          governance: 87,
          rating: "A+",
          trend: 'up'
        },
        {
          project: "Nigeria FinTech",
          sector: "Financial Services",
          esgScore: 75,
          environmental: 68,
          social: 82,
          governance: 75,
          rating: "A-",
          trend: 'up'
        }
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(esgAnalytics);
  });

  // Investment Recommendations Engine
  app.get("/api/investment/recommendations", async (req, res) => {
    const { returnTarget, riskTolerance, timeHorizon, sector, geography } = req.query;
    
    const recommendations = {
      criteria: {
        returnTarget: parseFloat(returnTarget as string) || 15,
        riskTolerance: parseInt(riskTolerance as string) || 6,
        timeHorizon: timeHorizon || 'medium',
        preferredSectors: sector ? [sector] : ['renewable_energy', 'fintech'],
        geographicFocus: geography ? [geography] : ['kenya', 'nigeria']
      },
      recommendations: [
        {
          projectId: "rec-1",
          projectName: "Kenyan Solar Grid Extension",
          sector: "Renewable Energy",
          country: "Kenya",
          recommendationScore: 87,
          confidence: 91,
          expectedReturn: 16.8,
          riskLevel: 'Medium',
          investmentSize: 25.0,
          timeHorizon: '5-7 years',
          keyFactors: [
            "Strong government renewable energy policies",
            "Proven technology with local manufacturing",
            "World Bank co-financing commitment",
            "Experienced local development partner"
          ],
          risks: [
            "Currency devaluation risk",
            "Regulatory changes in feed-in tariffs",
            "Competition from other renewable projects"
          ],
          catalysts: [
            "New grid connection agreements",
            "Carbon credit monetization",
            "Rural electrification program expansion"
          ]
        },
        {
          projectId: "rec-2",
          projectName: "Nigerian AgriTech Platform",
          sector: "Agriculture Technology",
          country: "Nigeria",
          recommendationScore: 82,
          confidence: 85,
          expectedReturn: 19.2,
          riskLevel: 'High',
          investmentSize: 15.0,
          timeHorizon: '3-5 years',
          keyFactors: [
            "Large addressable market (200M+ farmers)",
            "Strong digital adoption trends",
            "Government support for digital agriculture",
            "Proven management team with exits"
          ],
          risks: [
            "High customer acquisition costs",
            "Technology adoption barriers",
            "Regulatory uncertainty in fintech"
          ],
          catalysts: [
            "Central Bank digital currency launch",
            "Government digitization initiatives",
            "International development funding"
          ]
        }
      ],
      portfolioImpact: {
        expectedReturn: 18.2,
        riskScore: 6.8,
        sharpeRatio: 2.67,
        successProbability: 94
      },
      marketAnalysis: {
        opportunitySize: {
          renewableEnergy: { size: "45B", growth: "+18%", competition: "Medium" },
          fintech: { size: "28B", growth: "+32%", competition: "High" },
          agricultureTech: { size: "12B", growth: "+24%", competition: "Low" }
        },
        timing: {
          cyclePosition: "Early Growth",
          score: 35,
          drivers: [
            "Government policy support increasing",
            "International development funding available",
            "Technology adoption accelerating",
            "ESG investment demand growing"
          ]
        }
      },
      lastUpdated: new Date().toISOString()
    };
    
    res.json(recommendations);
  });

  // Advanced Drill-Down Analytics Structure
  app.get("/api/analytics/drill-down-structure", async (req, res) => {
    const drillDownStructure = {
      hierarchy: [
        {
          id: "africa-overview",
          title: "Africa Investment Overview",
          level: 1,
          metrics: { 
            primary: 2847.3, 
            secondary: "B USD Total Market Cap",
            growth: "+12.4%",
            projects: 1247
          },
          visualizationType: 'bar',
          timeGranularity: 'quarterly',
          children: [
            {
              id: "sectors",
              title: "Sector Analysis",
              level: 2,
              parentId: "africa-overview",
              metrics: { 
                primary: 8, 
                secondary: "Active Sectors",
                topSector: "Renewable Energy",
                allocation: "32%"
              },
              visualizationType: 'pie',
              timeGranularity: 'monthly'
            },
            {
              id: "countries",
              title: "Country Performance",
              level: 2,
              parentId: "africa-overview",
              metrics: { 
                primary: 54, 
                secondary: "Countries",
                topCountry: "Nigeria",
                allocation: "28%"
              },
              visualizationType: 'heatmap',
              timeGranularity: 'quarterly'
            }
          ]
        }
      ],
      metadata: {
        totalLevels: 3,
        lastUpdated: new Date().toISOString(),
        dataPoints: 45200000,
        activeSources: 12
      }
    };
    
    res.json(drillDownStructure);
  });

  // Market Data Platform Comprehensive
  app.get("/api/market-data/comprehensive", async (req, res) => {
    const marketDataComprehensive = {
      securities: [
        {
          symbol: "NGAS",
          name: "Nigerian Gas Company",
          sector: "Energy",
          country: "Nigeria",
          price: 245.67,
          change: 12.34,
          changePercent: 5.3,
          volume: 2840000,
          marketCap: 24500000000,
          lastUpdate: new Date().toISOString(),
          status: 'active'
        },
        {
          symbol: "KREN",
          name: "Kenya Renewable Energy",
          sector: "Renewable Energy",
          country: "Kenya",
          price: 89.45,
          change: -2.15,
          changePercent: -2.3,
          volume: 1560000,
          marketCap: 8900000000,
          lastUpdate: new Date().toISOString(),
          status: 'active'
        }
      ],
      indices: [
        {
          name: "Africa Composite Index",
          code: "ACI",
          value: 2847.36,
          change: 34.52,
          changePercent: 1.23,
          components: 150,
          lastUpdate: new Date().toISOString(),
          ytdPerformance: 18.7
        }
      ],
      alerts: [
        {
          id: "alert-1",
          type: 'price',
          severity: 'high',
          title: "Price Spike Alert",
          message: "NGAS up 5.3% in last 10 minutes, volume surge detected",
          timestamp: new Date().toISOString(),
          symbol: "NGAS",
          acknowledged: false
        }
      ],
      orderBooks: {
        "NGAS": {
          symbol: "NGAS",
          bids: [
            { price: 245.65, quantity: 1500 },
            { price: 245.60, quantity: 2200 }
          ],
          asks: [
            { price: 245.70, quantity: 1200 },
            { price: 245.75, quantity: 1900 }
          ],
          lastTrade: { price: 245.67, quantity: 500, timestamp: new Date().toISOString() },
          spread: 0.05,
          depth: 5
        }
      },
      lastUpdated: new Date().toISOString()
    };
    
    res.json(marketDataComprehensive);
  });

  // Data Intelligence Comprehensive
  app.get("/api/data-intelligence/comprehensive", async (req, res) => {
    const dataIntelligence = {
      qualityMetrics: {
        overall: 92,
        completeness: 98,
        accuracy: 95,
        timeliness: 89,
        consistency: 94,
        validity: 91,
        uniqueness: 96,
        integrity: 88
      },
      dataSources: [
        {
          source: "IMF Economic Database",
          status: 'healthy',
          lastUpdate: new Date().toISOString(),
          recordCount: 45678,
          qualityScore: 96,
          issues: [],
          uptime: 99.8
        },
        {
          source: "World Bank Open Data",
          status: 'healthy',
          lastUpdate: new Date().toISOString(),
          recordCount: 123456,
          qualityScore: 94,
          issues: [],
          uptime: 98.5
        }
      ],
      insights: [
        {
          id: "insight-1",
          title: "Renewable Energy Investment Surge",
          description: "40% increase in renewable energy investments detected across East Africa in Q1 2025",
          impact: 'high',
          confidence: 94,
          category: 'trend',
          recommendations: [
            "Increase allocation to renewable energy sector",
            "Consider geographical diversification within East Africa"
          ]
        }
      ],
      systemMetrics: {
        uptime: 98.2,
        responseTime: 45,
        throughput: 12.5,
        errorRate: 0.2
      },
      lastUpdated: new Date().toISOString()
    };
    
    res.json(dataIntelligence);
  });

  // Institutional Dashboard Comprehensive
  app.get("/api/institutional/comprehensive", async (req, res) => {
    const institutionalData = {
      metrics: [
        {
          category: "Operational Performance",
          metrics: [
            {
              name: "Assets Under Management",
              value: "4.2B",
              change: 8.7,
              benchmark: 3.8,
              status: 'healthy',
              trend: 'up',
              details: "USD Billions"
            },
            {
              name: "Portfolio Utilization",
              value: "87%",
              change: 2.3,
              benchmark: 85,
              status: 'healthy',
              trend: 'up',
              details: "Active allocation rate"
            }
          ]
        },
        {
          category: "Risk Management",
          metrics: [
            {
              name: "Value at Risk (95%)",
              value: "67.3M",
              change: -12.4,
              benchmark: 75,
              status: 'healthy',
              trend: 'down',
              details: "USD Millions"
            },
            {
              name: "Stress Test Score",
              value: "8.4",
              change: 0.8,
              benchmark: 8.0,
              status: 'healthy',
              trend: 'up',
              details: "Out of 10"
            }
          ]
        }
      ],
      compliance: [
        {
          framework: "Basel III Capital Requirements",
          status: 'compliant',
          score: 96,
          lastAudit: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          nextReview: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
          requirements: [
            { requirement: "Capital Adequacy Ratio", status: 'met', details: "Current: 14.2% (Required: 10.5%)" },
            { requirement: "Liquidity Coverage Ratio", status: 'met', details: "Current: 125% (Required: 100%)" }
          ]
        }
      ],
      riskAlerts: [
        {
          id: "risk-1",
          severity: 'high',
          category: 'market',
          title: "Currency Exposure Concentration",
          description: "Nigerian Naira exposure exceeds 30% portfolio limit",
          impact: "Potential 15-20% portfolio volatility increase",
          probability: 75,
          recommendations: [
            "Implement currency hedging strategy",
            "Diversify across additional African currencies"
          ],
          timestamp: new Date().toISOString(),
          status: 'active'
        }
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(institutionalData);
  });

  // Advanced Forecasting Comprehensive
  app.get("/api/forecasting/comprehensive", async (req, res) => {
    const { timeHorizon = '3m' } = req.query;
    
    const forecastingData = {
      models: [
        {
          id: "model-1",
          name: "African Economic Growth Predictor",
          type: 'economic',
          algorithm: "LSTM Neural Network",
          accuracy: 87.3,
          confidence: 91.2,
          lastTrained: new Date(Date.now() - 86400000).toISOString(),
          status: 'active',
          forecasts: [
            {
              metric: "GDP Growth Rate",
              current: 4.2,
              forecast_1m: 4.3,
              forecast_3m: 4.8,
              forecast_6m: 5.1,
              forecast_1y: 5.4,
              confidence_interval: [4.1, 6.2]
            }
          ]
        }
      ],
      scenarios: [
        {
          scenario: "Global Economic Slowdown",
          probability: 35,
          impact: {
            gdp_growth: -2.1,
            inflation: 1.8,
            market_performance: -15.3,
            currency_stability: -8.7,
            investment_flow: -22.4
          },
          triggers: [
            "US Interest Rate Increases",
            "China Manufacturing Decline",
            "European Energy Crisis"
          ],
          indicators: [
            { name: "Global PMI", current_value: 48.2, threshold: 50.0, probability: 72 }
          ]
        }
      ],
      insights: [
        {
          id: "insight-1",
          title: "Renewable Energy Investment Surge Predicted",
          description: "AI models indicate a 400% increase in renewable energy investments across East Africa by Q3 2025",
          category: 'opportunity',
          timeframe: "6-9 months",
          confidence: 91,
          impact_score: 8.7,
          supporting_data: [
            "Government Policy Changes",
            "International Funding Commitments"
          ],
          recommendations: [
            "Increase renewable energy sector allocation to 25-30%",
            "Establish partnerships with local solar manufacturers"
          ],
          created_at: new Date().toISOString()
        }
      ],
      modelPerformance: {
        averageAccuracy: 84.3,
        totalPredictions: 1247,
        successfulPredictions: 1051,
        lastValidation: new Date().toISOString()
      },
      lastUpdated: new Date().toISOString()
    };
    
    res.json(forecastingData);
  });

  // Drill-Down Structure Data
  app.get("/api/analytics/drill-down-structure", async (req, res) => {
    const drillDownStructure = {
      hierarchy: [
        {
          id: "africa-overview",
          title: "Africa Investment Overview",
          level: 1,
          type: "continent",
          value: 2847.3,
          unit: "USD Million",
          change: 12.4,
          children: [
            {
              id: "east-africa",
              title: "East Africa Region",
              level: 2,
              type: "region",
              value: 1240.5,
              unit: "USD Million",
              change: 18.2,
              children: [
                {
                  id: "kenya-analysis",
                  title: "Kenya Market Analysis",
                  level: 3,
                  type: "country",
                  value: 485.7,
                  unit: "USD Million",
                  change: 24.8,
                  children: [
                    {
                      id: "kenya-fintech",
                      title: "Kenya FinTech Sector",
                      level: 4,
                      type: "sector",
                      value: 156.2,
                      unit: "USD Million",
                      change: 35.6,
                      children: []
                    },
                    {
                      id: "kenya-renewable",
                      title: "Kenya Renewable Energy",
                      level: 4,
                      type: "sector",
                      value: 198.4,
                      unit: "USD Million",
                      change: 28.3,
                      children: []
                    }
                  ]
                },
                {
                  id: "ethiopia-analysis",
                  title: "Ethiopia Market Analysis", 
                  level: 3,
                  type: "country",
                  value: 324.1,
                  unit: "USD Million",
                  change: 15.7,
                  children: []
                }
              ]
            },
            {
              id: "west-africa",
              title: "West Africa Region",
              level: 2,
              type: "region", 
              value: 892.4,
              unit: "USD Million",
              change: 8.9,
              children: [
                {
                  id: "nigeria-analysis",
                  title: "Nigeria Market Analysis",
                  level: 3,
                  type: "country",
                  value: 512.7,
                  unit: "USD Million",
                  change: 11.2,
                  children: []
                },
                {
                  id: "ghana-analysis",
                  title: "Ghana Market Analysis",
                  level: 3,
                  type: "country",
                  value: 285.3,
                  unit: "USD Million",
                  change: 6.8,
                  children: []
                }
              ]
            }
          ]
        }
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(drillDownStructure);
  });

  // Advanced Analytics Interactive Endpoints
  app.get("/api/analytics/detailed-metrics", async (req, res) => {
    const detailedMetrics = {
      metrics: [
        {
          name: "Total Investment Volume",
          value: 2847.3,
          unit: "Million USD",
          change: 12.4,
          trend: "up",
          details: "Cross-sector investment flows in Q1 2025",
          category: "investment",
          subcategories: [
            { name: "Private Equity", value: 1240.5, change: 18.2 },
            { name: "Infrastructure", value: 892.1, change: 8.7 },
            { name: "Green Bonds", value: 714.7, change: 25.3 }
          ]
        },
        {
          name: "Risk-Adjusted Returns",
          value: 14.8,
          unit: "Percentage",
          change: 2.3,
          trend: "up",
          details: "Portfolio-weighted average returns adjusted for AfroRisk score",
          category: "performance",
          subcategories: [
            { name: "Low Risk", value: 8.2, change: 1.4 },
            { name: "Medium Risk", value: 14.8, change: 2.3 },
            { name: "High Risk", value: 22.6, change: 3.7 }
          ]
        },
        {
          name: "ESG Compliance Score",
          value: 87.4,
          unit: "Score (0-100)",
          change: 4.2,
          trend: "up",
          details: "Environmental, Social, Governance weighted compliance",
          category: "esg",
          subcategories: [
            { name: "Environmental", value: 89.1, change: 5.2 },
            { name: "Social", value: 86.7, change: 3.8 },
            { name: "Governance", value: 86.4, change: 3.6 }
          ]
        }
      ],
      correlations: [
        { metric1: "Investment Volume", metric2: "GDP Growth", correlation: 0.72 },
        { metric1: "Risk Score", metric2: "Return Rate", correlation: 0.68 },
        { metric1: "ESG Score", metric2: "Investor Interest", correlation: 0.84 }
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(detailedMetrics);
  });

  // Interactive Drill-Down Data Processing
  app.post("/api/analytics/drill-down/navigate", async (req, res) => {
    const { nodeId, level, filters } = req.body;
    
    const navigationResult = {
      nodeId,
      level,
      data: {
        metrics: [
          {
            name: "Sector Performance",
            value: 847.3,
            breakdown: [
              { category: "Renewable Energy", value: 285.4, weight: 33.7 },
              { category: "Agriculture Tech", value: 178.9, weight: 21.1 },
              { category: "FinTech", value: 152.7, weight: 18.0 },
              { category: "Infrastructure", value: 135.2, weight: 16.0 },
              { category: "Healthcare", value: 95.1, weight: 11.2 }
            ]
          }
        ],
        visualizations: [
          {
            type: "treemap",
            data: { sectors: 8, countries: 12, projects: 445 },
            config: { depth: level, interactive: true }
          },
          {
            type: "heatmap", 
            data: { matrix: "risk_return", dimensions: "54x8" },
            config: { colorScale: "viridis", responsive: true }
          }
        ],
        interactions: {
          canDrillDown: level < 3,
          availableFilters: ["sector", "country", "risk_level", "time_period"],
          exportFormats: ["csv", "xlsx", "pdf"]
        }
      },
      timestamp: new Date().toISOString()
    };
    
    res.json(navigationResult);
  });

  // Market Data Real-Time Updates
  app.get("/api/market-data/real-time/:symbol", async (req, res) => {
    const { symbol } = req.params;
    
    const realTimeData = {
      symbol: symbol.toUpperCase(),
      price: 245.67 + (Math.random() - 0.5) * 10,
      change: (Math.random() - 0.5) * 20,
      volume: Math.floor(Math.random() * 5000000) + 1000000,
      timestamp: new Date().toISOString(),
      orderBook: {
        bids: Array.from({ length: 5 }, (_, i) => ({
          price: 245.67 - (i + 1) * 0.05,
          quantity: Math.floor(Math.random() * 2000) + 500
        })),
        asks: Array.from({ length: 5 }, (_, i) => ({
          price: 245.67 + (i + 1) * 0.05,
          quantity: Math.floor(Math.random() * 2000) + 500
        }))
      }
    };
    
    res.json(realTimeData);
  });

  // Data Intelligence Interactive Actions
  app.post("/api/data-intelligence/run-quality-check", async (req, res) => {
    const { dataSource, checkType } = req.body;
    
    const qualityCheckResult = {
      checkId: `qc_${Date.now()}`,
      dataSource: dataSource || "all",
      checkType: checkType || "comprehensive",
      results: {
        completeness: Math.random() * 10 + 90,
        accuracy: Math.random() * 8 + 92,
        timeliness: Math.random() * 15 + 85,
        consistency: Math.random() * 12 + 88,
        anomaliesDetected: Math.floor(Math.random() * 5),
        recordsProcessed: Math.floor(Math.random() * 100000) + 500000
      },
      recommendations: [
        "Review data validation rules for improved accuracy",
        "Implement automated anomaly detection alerts",
        "Consider increasing data refresh frequency",
        "Optimize data pipeline for reduced latency"
      ],
      status: "completed",
      executionTime: Math.floor(Math.random() * 30) + 10,
      timestamp: new Date().toISOString()
    };
    
    setTimeout(() => {
      res.json(qualityCheckResult);
    }, 2000); // Simulate processing time
  });

  // Institutional Actions and Updates
  app.post("/api/institutional/update-compliance", async (req, res) => {
    const { framework, requirements } = req.body;
    
    const complianceUpdate = {
      framework: framework || "Basel III",
      status: "updated",
      newScore: Math.floor(Math.random() * 10) + 90,
      changesApplied: requirements?.length || 3,
      nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      auditTrail: {
        updatedBy: "system",
        timestamp: new Date().toISOString(),
        changes: [
          "Capital adequacy ratio recalculated",
          "Liquidity coverage updated",
          "Risk assessment refreshed"
        ]
      }
    };
    
    res.json(complianceUpdate);
  });

  // Forecasting Model Training
  app.post("/api/forecasting/retrain-model", async (req, res) => {
    const { modelId, parameters } = req.body;
    
    // Simulate model training process
    const trainingJob = {
      jobId: `train_${Date.now()}`,
      modelId: modelId || "model-1",
      status: "started",
      progress: 0,
      estimatedTime: "15 minutes",
      parameters: parameters || {},
      timestamp: new Date().toISOString()
    };
    
    res.json(trainingJob);
    
    // Simulate training progress updates (in real app, this would be WebSocket)
    setTimeout(() => {
      (trainingJob as any).progress = 100;
      (trainingJob as any).status = "completed";
      (trainingJob as any).newAccuracy = Math.random() * 5 + 85;
    }, 5000);
  });

  // Market Data Interactive Updates
  app.post("/api/market-data/update-alert", async (req, res) => {
    const { symbol, threshold, type, enabled } = req.body;
    
    const alertUpdate = {
      id: `alert_${Date.now()}`,
      symbol: symbol || "NGAS",
      threshold: threshold || 250.0,
      type: type || "price_above",
      enabled: enabled !== false,
      status: "updated",
      timestamp: new Date().toISOString(),
      message: `Alert ${enabled !== false ? 'enabled' : 'disabled'} for ${symbol} ${type} ${threshold}`
    };
    
    res.json(alertUpdate);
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
      res.status(500).json({ error: 'Rating calculation failed', details: (error as Error).message });
    }
  });

  return httpServer;
}
