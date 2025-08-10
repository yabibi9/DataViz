import { 
  type User, type InsertUser, 
  type Project, type InsertProject, 
  type RiskMetric, type InsertRiskMetric, 
  type PortfolioInvestment, type InsertPortfolioInvestment,
  type BlendedFinance, type InsertBlendedFinance,
  type InvestorProfile, type InsertInvestorProfile,
  type AnalyticsData, type InsertAnalyticsData,
  type Report, type InsertReport,
  type NetworkConnection, type InsertNetworkConnection,
  type MarketData, type InsertMarketData,
  type AlertSetting, type InsertAlertSetting
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Project operations
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  getProjectsByCountry(country: string): Promise<Project[]>;
  getProjectsBySector(sector: string): Promise<Project[]>;
  searchProjects(query: string): Promise<Project[]>;
  
  // Risk metrics operations
  getRiskMetrics(): Promise<RiskMetric[]>;
  updateRiskMetric(category: string, updates: Partial<RiskMetric>): Promise<RiskMetric | undefined>;
  
  // Portfolio operations
  getPortfolioInvestments(userId: string): Promise<PortfolioInvestment[]>;
  createPortfolioInvestment(investment: InsertPortfolioInvestment): Promise<PortfolioInvestment>;
  updatePortfolioInvestment(id: string, updates: Partial<PortfolioInvestment>): Promise<PortfolioInvestment | undefined>;
  
  // Blended Finance operations
  getBlendedFinanceOpportunities(): Promise<BlendedFinance[]>;
  getBlendedFinanceByProject(projectId: string): Promise<BlendedFinance | undefined>;
  createBlendedFinance(blendedFinance: InsertBlendedFinance): Promise<BlendedFinance>;
  
  // Investor Profile operations
  getInvestorProfiles(): Promise<InvestorProfile[]>;
  getInvestorProfile(userId: string): Promise<InvestorProfile | undefined>;
  createInvestorProfile(profile: InsertInvestorProfile): Promise<InvestorProfile>;
  updateInvestorProfile(userId: string, updates: Partial<InvestorProfile>): Promise<InvestorProfile | undefined>;
  matchInvestorsToProject(projectId: string): Promise<InvestorProfile[]>;
  
  // Analytics operations
  getAnalyticsData(filters?: { dataType?: string, country?: string, sector?: string }): Promise<AnalyticsData[]>;
  createAnalyticsData(data: InsertAnalyticsData): Promise<AnalyticsData>;
  getMarketSummary(): Promise<any>;
  getSectorPerformance(): Promise<any>;
  getRiskAnalysis(): Promise<any>;
  
  // Reports operations
  getReports(userId?: string): Promise<Report[]>;
  getReport(id: string): Promise<Report | undefined>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined>;
  deleteReport(id: string): Promise<boolean>;
  
  // Network operations
  getNetworkConnections(userId: string): Promise<NetworkConnection[]>;
  createNetworkConnection(connection: InsertNetworkConnection): Promise<NetworkConnection>;
  updateNetworkConnection(id: string, updates: Partial<NetworkConnection>): Promise<NetworkConnection | undefined>;
  getSuggestedConnections(userId: string): Promise<User[]>;
  
  // Market data operations
  getMarketData(symbols?: string[]): Promise<MarketData[]>;
  createMarketData(data: InsertMarketData): Promise<MarketData>;
  getLatestFxRates(): Promise<MarketData[]>;
  getCommodityPrices(): Promise<MarketData[]>;
  
  // Alert operations
  getAlertSettings(userId: string): Promise<AlertSetting[]>;
  createAlertSetting(alert: InsertAlertSetting): Promise<AlertSetting>;
  updateAlertSetting(id: string, updates: Partial<AlertSetting>): Promise<AlertSetting | undefined>;
  deleteAlertSetting(id: string): Promise<boolean>;
  checkAlerts(): Promise<AlertSetting[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;
  private riskMetrics: Map<string, RiskMetric>;
  private portfolioInvestments: Map<string, PortfolioInvestment>;
  private blendedFinanceOpportunities: Map<string, BlendedFinance>;
  private investorProfiles: Map<string, InvestorProfile>;
  private analyticsData: Map<string, AnalyticsData>;
  private reports: Map<string, Report>;
  private networkConnections: Map<string, NetworkConnection>;
  private marketData: Map<string, MarketData>;
  private alertSettings: Map<string, AlertSetting>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.riskMetrics = new Map();
    this.portfolioInvestments = new Map();
    this.blendedFinanceOpportunities = new Map();
    this.investorProfiles = new Map();
    this.analyticsData = new Map();
    this.reports = new Map();
    this.networkConnections = new Map();
    this.marketData = new Map();
    this.alertSettings = new Map();
    
    // Initialize with comprehensive sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample users with different profiles
    const sampleUsers = [
      {
        id: randomUUID(),
        username: "investor1",
        password: "hashed",
        userType: "investor",
        name: "Sarah Chen",
        email: "sarah@africanfunds.com",
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        username: "developer1", 
        password: "hashed",
        userType: "project-developer",
        name: "Kwame Asante",
        email: "kwame@greenenergy.gh",
        createdAt: new Date()
      }
    ];
    
    sampleUsers.forEach(user => this.users.set(user.id, user));

    // Sample risk metrics
    const riskMetrics = [
      { id: randomUUID(), category: "political", score: "7.2", trend: "stable", change: "+0.3", updatedAt: new Date() },
      { id: randomUUID(), category: "currency", score: "6.8", trend: "improving", change: "+0.8", updatedAt: new Date() },
      { id: randomUUID(), category: "regulatory", score: "8.1", trend: "improving", change: "+1.2", updatedAt: new Date() },
      { id: randomUUID(), category: "operational", score: "7.5", trend: "stable", change: "+0.1", updatedAt: new Date() }
    ];
    
    riskMetrics.forEach(metric => this.riskMetrics.set(metric.category, metric));

    // Sample projects
    const projects = [
      {
        id: randomUUID(),
        title: "Ghana Solar Farm Development",
        sector: "Renewable Energy",
        country: "Ghana",
        fundingRequired: "$45M",
        stage: "Investment Ready",
        riskRating: "A-",
        expectedReturn: "12-15%",
        timeline: "24 months",
        blendedFinance: true,
        impact: {
          jobs: 850,
          powerGenerated: "100MW",
          co2Reduction: "75,000 tons/year"
        },
        progress: 85,
        status: "Verified",
        description: "Large-scale solar farm development project in Ghana focused on renewable energy generation and grid connectivity.",
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        title: "Kenya Agricultural Supply Chain",
        sector: "Agriculture",
        country: "Kenya",
        fundingRequired: "$28M",
        stage: "Due Diligence",
        riskRating: "B+",
        expectedReturn: "14-18%",
        timeline: "18 months",
        blendedFinance: true,
        impact: {
          farmers: 15000,
          productivity: "+35%",
          foodSecurity: "200,000 people"
        },
        progress: 65,
        status: "Under Review",
        description: "Agricultural supply chain optimization project focusing on farmer productivity and food security.",
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        title: "Nigeria Logistics Hub",
        sector: "Infrastructure",
        country: "Nigeria",
        fundingRequired: "$120M",
        stage: "Structuring",
        riskRating: "B",
        expectedReturn: "16-20%",
        timeline: "36 months",
        blendedFinance: true,
        impact: {
          capacity: "500,000 tons/year",
          efficiency: "+40%",
          jobs: 2500
        },
        progress: 45,
        status: "In Progress",
        description: "Major logistics hub development project to improve trade and transportation efficiency in Nigeria.",
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        title: "Rwanda Digital Infrastructure",
        sector: "Technology",
        country: "Rwanda",
        fundingRequired: "$35M",
        stage: "Investment Ready",
        riskRating: "A",
        expectedReturn: "13-16%",
        timeline: "20 months",
        blendedFinance: false,
        impact: {
          connectivity: "1M people",
          digitalGrowth: "+50%",
          startups: 200
        },
        progress: 90,
        status: "Verified",
        description: "Digital infrastructure development project to expand internet connectivity and digital services in Rwanda.",
        createdAt: new Date()
      }
    ];
    
    projects.forEach(project => this.projects.set(project.id, project));

    // Sample blended finance opportunities
    const blendedFinanceOps = [
      {
        id: randomUUID(),
        projectId: projects[0].id,
        grantFunding: "15000000",
        debtFinancing: "20000000", 
        equityFinancing: "10000000",
        governmentIncentives: { taxCredits: "5M", landLease: "subsidized" },
        carbonCredits: "125000",
        impactMetrics: { co2Avoided: "300000 tons", jobsCreated: 2500 },
        minimumInvestment: "100000",
        maximumInvestment: "5000000",
        tenure: 120,
        createdAt: new Date()
      }
    ];

    blendedFinanceOps.forEach(bf => this.blendedFinanceOpportunities.set(bf.id, bf));

    // Sample investor profiles
    const investorProfiles = [
      {
        id: randomUUID(),
        userId: sampleUsers[0].id,
        profileType: "institutional",
        aum: "500000000",
        investmentFocus: { sectors: ["Renewable Energy", "Infrastructure"], regions: ["West Africa"], ticketSize: "1M-10M" },
        riskAppetite: "moderate",
        esgCriteria: { environmental: true, social: true, governance: true },
        portfolioAllocation: { africa: "35%", emerging: "65%" },
        complianceRequirements: { fatca: true, mifid: true },
        preferredCurrencies: ["USD", "EUR"],
        minimumTicketSize: "1000000",
        maximumTicketSize: "10000000",
        geographicPreferences: { regions: ["West Africa", "East Africa"], excluded: [] },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    investorProfiles.forEach(profile => this.investorProfiles.set(profile.userId, profile));

    // Sample market data
    const marketDataSamples = [
      {
        id: randomUUID(),
        dataPoint: "fx_rates",
        symbol: "USDNGN",
        value: "1650.50",
        previousValue: "1645.20",
        change: "5.30",
        changePercent: "0.32",
        timestamp: new Date(),
        source: "central_bank",
        isLive: false
      },
      {
        id: randomUUID(),
        dataPoint: "commodity_prices", 
        symbol: "BRENT",
        value: "85.40",
        previousValue: "84.20",
        change: "1.20",
        changePercent: "1.42",
        timestamp: new Date(),
        source: "reuters",
        isLive: false
      }
    ];

    marketDataSamples.forEach(data => this.marketData.set(data.symbol, data));

    // Sample analytics data
    const analyticsDataSamples = [
      {
        id: randomUUID(),
        dataType: "sector_performance",
        country: null,
        sector: "Renewable Energy",
        timeframe: "quarterly",
        metrics: {
          performance: 87,
          growth: 12.5,
          riskAdjustedReturn: 15.2,
          volatility: 18.3
        },
        sourceUrls: ["https://example.com/data"],
        confidence: "92.5",
        lastUpdated: new Date(),
        isLive: false
      }
    ];

    analyticsDataSamples.forEach(data => this.analyticsData.set(data.id, data));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      userType: insertUser.userType || "investor"
    };
    this.users.set(id, user);
    return user;
  }

  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = { 
      ...insertProject, 
      id, 
      createdAt: new Date(),
      progress: insertProject.progress || 0,
      status: insertProject.status || "Under Review",
      description: insertProject.description || null,
      blendedFinance: insertProject.blendedFinance || null
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    
    const updatedProject = { ...project, ...updates };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async getProjectsByCountry(country: string): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(
      project => project.country.toLowerCase() === country.toLowerCase()
    );
  }

  async getProjectsBySector(sector: string): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(
      project => project.sector.toLowerCase() === sector.toLowerCase()
    );
  }

  async searchProjects(query: string): Promise<Project[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.projects.values()).filter(
      project => 
        project.title.toLowerCase().includes(searchTerm) ||
        project.sector.toLowerCase().includes(searchTerm) ||
        project.country.toLowerCase().includes(searchTerm)
    );
  }

  async getRiskMetrics(): Promise<RiskMetric[]> {
    return Array.from(this.riskMetrics.values());
  }

  async updateRiskMetric(category: string, updates: Partial<RiskMetric>): Promise<RiskMetric | undefined> {
    const metric = this.riskMetrics.get(category);
    if (!metric) return undefined;
    
    const updatedMetric = { ...metric, ...updates, updatedAt: new Date() };
    this.riskMetrics.set(category, updatedMetric);
    return updatedMetric;
  }

  async getPortfolioInvestments(userId: string): Promise<PortfolioInvestment[]> {
    return Array.from(this.portfolioInvestments.values()).filter(
      investment => investment.userId === userId
    );
  }

  async createPortfolioInvestment(insertInvestment: InsertPortfolioInvestment): Promise<PortfolioInvestment> {
    const id = randomUUID();
    const investment: PortfolioInvestment = { 
      ...insertInvestment, 
      id, 
      investmentDate: new Date(),
      status: insertInvestment.status || "active",
      expectedReturn: insertInvestment.expectedReturn || null,
      actualReturn: insertInvestment.actualReturn || null,
      riskLevel: insertInvestment.riskLevel || null,
      notes: insertInvestment.notes || null
    };
    this.portfolioInvestments.set(id, investment);
    return investment;
  }

  async updatePortfolioInvestment(id: string, updates: Partial<PortfolioInvestment>): Promise<PortfolioInvestment | undefined> {
    const investment = this.portfolioInvestments.get(id);
    if (!investment) return undefined;
    
    const updatedInvestment = { ...investment, ...updates };
    this.portfolioInvestments.set(id, updatedInvestment);
    return updatedInvestment;
  }

  // Blended Finance Methods
  async getBlendedFinanceOpportunities(): Promise<BlendedFinance[]> {
    return Array.from(this.blendedFinanceOpportunities.values());
  }

  async getBlendedFinanceByProject(projectId: string): Promise<BlendedFinance | undefined> {
    return Array.from(this.blendedFinanceOpportunities.values())
      .find(bf => bf.projectId === projectId);
  }

  async createBlendedFinance(insertBlendedFinance: InsertBlendedFinance): Promise<BlendedFinance> {
    const id = randomUUID();
    const blendedFinance: BlendedFinance = {
      ...insertBlendedFinance,
      id,
      createdAt: new Date(),
      grantFunding: insertBlendedFinance.grantFunding || null,
      debtFinancing: insertBlendedFinance.debtFinancing || null,
      equityFinancing: insertBlendedFinance.equityFinancing || null,
      governmentIncentives: insertBlendedFinance.governmentIncentives || null,
      carbonCredits: insertBlendedFinance.carbonCredits || null,
      impactMetrics: insertBlendedFinance.impactMetrics || null,
      minimumInvestment: insertBlendedFinance.minimumInvestment || null,
      maximumInvestment: insertBlendedFinance.maximumInvestment || null,
      tenure: insertBlendedFinance.tenure || null
    };
    this.blendedFinanceOpportunities.set(id, blendedFinance);
    return blendedFinance;
  }

  // Investor Profile Methods
  async getInvestorProfiles(): Promise<InvestorProfile[]> {
    return Array.from(this.investorProfiles.values());
  }

  async getInvestorProfile(userId: string): Promise<InvestorProfile | undefined> {
    return this.investorProfiles.get(userId);
  }

  async createInvestorProfile(insertProfile: InsertInvestorProfile): Promise<InvestorProfile> {
    const id = randomUUID();
    const profile: InvestorProfile = {
      ...insertProfile,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      aum: insertProfile.aum || null,
      investmentFocus: insertProfile.investmentFocus || null,
      riskAppetite: insertProfile.riskAppetite || null,
      esgCriteria: insertProfile.esgCriteria || null,
      portfolioAllocation: insertProfile.portfolioAllocation || null,
      complianceRequirements: insertProfile.complianceRequirements || null,
      preferredCurrencies: insertProfile.preferredCurrencies || null,
      minimumTicketSize: insertProfile.minimumTicketSize || null,
      maximumTicketSize: insertProfile.maximumTicketSize || null,
      geographicPreferences: insertProfile.geographicPreferences || null
    };
    this.investorProfiles.set(insertProfile.userId, profile);
    return profile;
  }

  async updateInvestorProfile(userId: string, updates: Partial<InvestorProfile>): Promise<InvestorProfile | undefined> {
    const profile = this.investorProfiles.get(userId);
    if (!profile) return undefined;
    
    const updatedProfile = { ...profile, ...updates, updatedAt: new Date() };
    this.investorProfiles.set(userId, updatedProfile);
    return updatedProfile;
  }

  async matchInvestorsToProject(projectId: string): Promise<InvestorProfile[]> {
    const project = await this.getProject(projectId);
    if (!project) return [];
    
    return Array.from(this.investorProfiles.values()).filter(profile => {
      const focus = profile.investmentFocus as any;
      return focus?.sectors?.includes(project.sector) || 
             focus?.regions?.some((region: string) => project.country.includes(region));
    });
  }

  // Analytics Methods
  async getAnalyticsData(filters?: { dataType?: string, country?: string, sector?: string }): Promise<AnalyticsData[]> {
    let data = Array.from(this.analyticsData.values());
    
    if (filters?.dataType) {
      data = data.filter(d => d.dataType === filters.dataType);
    }
    if (filters?.country) {
      data = data.filter(d => d.country === filters.country);
    }
    if (filters?.sector) {
      data = data.filter(d => d.sector === filters.sector);
    }
    
    return data;
  }

  async createAnalyticsData(insertData: InsertAnalyticsData): Promise<AnalyticsData> {
    const id = randomUUID();
    const data: AnalyticsData = {
      ...insertData,
      id,
      lastUpdated: new Date(),
      country: insertData.country || null,
      sector: insertData.sector || null,
      timeframe: insertData.timeframe || null,
      sourceUrls: insertData.sourceUrls || null,
      confidence: insertData.confidence || null,
      isLive: insertData.isLive || false
    };
    this.analyticsData.set(id, data);
    return data;
  }

  async getMarketSummary(): Promise<any> {
    const projects = await this.getProjects();
    const totalValue = projects.reduce((sum, p) => {
      const value = parseFloat(p.fundingRequired.replace(/[^0-9.]/g, ''));
      return sum + value;
    }, 0);

    return {
      totalMarketCap: `$${(totalValue / 1000).toFixed(1)}B`,
      activeProjects: projects.length,
      avgROI: "18.5%",
      totalCountries: Array.from(new Set(projects.map(p => p.country))).length,
      totalSectors: Array.from(new Set(projects.map(p => p.sector))).length,
      blendedFinanceOps: this.blendedFinanceOpportunities.size,
      riskTrend: "improving"
    };
  }

  async getSectorPerformance(): Promise<any> {
    const projects = await this.getProjects();
    const sectorStats = projects.reduce((acc: any, project) => {
      if (!acc[project.sector]) {
        acc[project.sector] = { count: 0, totalFunding: 0, avgRisk: 0 };
      }
      acc[project.sector].count++;
      const funding = parseFloat(project.fundingRequired.replace(/[^0-9.]/g, ''));
      acc[project.sector].totalFunding += funding;
      
      const riskScore = project.riskRating.includes('A') ? 85 : 
                       project.riskRating.includes('B') ? 70 : 60;
      acc[project.sector].avgRisk += riskScore;
      return acc;
    }, {});

    Object.keys(sectorStats).forEach(sector => {
      sectorStats[sector].avgRisk = Math.round(sectorStats[sector].avgRisk / sectorStats[sector].count);
      sectorStats[sector].performance = sectorStats[sector].avgRisk + Math.random() * 10;
    });

    return sectorStats;
  }

  async getRiskAnalysis(): Promise<any> {
    const metrics = await this.getRiskMetrics();
    const marketData = Array.from(this.marketData.values());
    
    return {
      overallRisk: 7.1,
      trend: "stable",
      factors: metrics.map(m => ({
        category: m.category,
        score: parseFloat(m.score),
        trend: m.trend,
        impact: "medium"
      })),
      volatility: marketData.reduce((sum, d) => sum + Math.abs(parseFloat(d.changePercent || "0")), 0) / marketData.length || 0,
      correlation: 0.65
    };
  }

  // Reports Methods
  async getReports(userId?: string): Promise<Report[]> {
    const reports = Array.from(this.reports.values());
    if (userId) {
      return reports.filter(r => r.generatedBy === userId || r.isPublic);
    }
    return reports.filter(r => r.isPublic);
  }

  async getReport(id: string): Promise<Report | undefined> {
    return this.reports.get(id);
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = randomUUID();
    const report: Report = {
      ...insertReport,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      description: insertReport.description || null,
      charts: insertReport.charts || null,
      filters: insertReport.filters || null,
      isPublic: insertReport.isPublic || false,
      tags: insertReport.tags || null
    };
    this.reports.set(id, report);
    return report;
  }

  async updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined> {
    const report = this.reports.get(id);
    if (!report) return undefined;
    
    const updatedReport = { ...report, ...updates, updatedAt: new Date() };
    this.reports.set(id, updatedReport);
    return updatedReport;
  }

  async deleteReport(id: string): Promise<boolean> {
    return this.reports.delete(id);
  }

  // Network Methods
  async getNetworkConnections(userId: string): Promise<NetworkConnection[]> {
    return Array.from(this.networkConnections.values())
      .filter(c => c.initiatorId === userId || c.recipientId === userId);
  }

  async createNetworkConnection(insertConnection: InsertNetworkConnection): Promise<NetworkConnection> {
    const id = randomUUID();
    const connection: NetworkConnection = {
      ...insertConnection,
      id,
      createdAt: new Date(),
      status: insertConnection.status || "pending",
      message: insertConnection.message || null,
      acceptedAt: null
    };
    this.networkConnections.set(id, connection);
    return connection;
  }

  async updateNetworkConnection(id: string, updates: Partial<NetworkConnection>): Promise<NetworkConnection | undefined> {
    const connection = this.networkConnections.get(id);
    if (!connection) return undefined;
    
    const updatedConnection = { 
      ...connection, 
      ...updates,
      acceptedAt: updates.status === 'accepted' ? new Date() : connection.acceptedAt
    };
    this.networkConnections.set(id, updatedConnection);
    return updatedConnection;
  }

  async getSuggestedConnections(userId: string): Promise<User[]> {
    const userProfile = await this.getInvestorProfile(userId);
    const allUsers = Array.from(this.users.values());
    const existingConnections = await this.getNetworkConnections(userId);
    const connectedUserIds = new Set(existingConnections.map(c => 
      c.initiatorId === userId ? c.recipientId : c.initiatorId
    ));
    
    return allUsers
      .filter(u => u.id !== userId && !connectedUserIds.has(u.id))
      .slice(0, 10); // Limit suggestions
  }

  // Market Data Methods
  async getMarketData(symbols?: string[]): Promise<MarketData[]> {
    const data = Array.from(this.marketData.values());
    if (symbols) {
      return data.filter(d => symbols.includes(d.symbol));
    }
    return data;
  }

  async createMarketData(insertData: InsertMarketData): Promise<MarketData> {
    const id = randomUUID();
    const data: MarketData = {
      ...insertData,
      id,
      timestamp: new Date(),
      previousValue: insertData.previousValue || null,
      change: insertData.change || null,
      changePercent: insertData.changePercent || null,
      source: insertData.source || null,
      isLive: insertData.isLive || false
    };
    this.marketData.set(insertData.symbol, data);
    return data;
  }

  async getLatestFxRates(): Promise<MarketData[]> {
    return Array.from(this.marketData.values())
      .filter(d => d.dataPoint === 'fx_rates');
  }

  async getCommodityPrices(): Promise<MarketData[]> {
    return Array.from(this.marketData.values())
      .filter(d => d.dataPoint === 'commodity_prices');
  }

  // Alert Methods
  async getAlertSettings(userId: string): Promise<AlertSetting[]> {
    return Array.from(this.alertSettings.values())
      .filter(a => a.userId === userId);
  }

  async createAlertSetting(insertAlert: InsertAlertSetting): Promise<AlertSetting> {
    const id = randomUUID();
    const alert: AlertSetting = {
      ...insertAlert,
      id,
      createdAt: new Date(),
      targetId: insertAlert.targetId || null,
      isActive: insertAlert.isActive || true,
      lastTriggered: null
    };
    this.alertSettings.set(id, alert);
    return alert;
  }

  async updateAlertSetting(id: string, updates: Partial<AlertSetting>): Promise<AlertSetting | undefined> {
    const alert = this.alertSettings.get(id);
    if (!alert) return undefined;
    
    const updatedAlert = { ...alert, ...updates };
    this.alertSettings.set(id, updatedAlert);
    return updatedAlert;
  }

  async deleteAlertSetting(id: string): Promise<boolean> {
    return this.alertSettings.delete(id);
  }

  async checkAlerts(): Promise<AlertSetting[]> {
    // Mock implementation - would check market conditions against alert thresholds
    return Array.from(this.alertSettings.values())
      .filter(a => a.isActive && Math.random() > 0.8); // 20% chance of triggering
  }
}

export const storage = new MemStorage();
