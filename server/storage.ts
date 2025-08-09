import { type User, type InsertUser, type Project, type InsertProject, type RiskMetric, type InsertRiskMetric, type PortfolioInvestment, type InsertPortfolioInvestment } from "@shared/schema";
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;
  private riskMetrics: Map<string, RiskMetric>;
  private portfolioInvestments: Map<string, PortfolioInvestment>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.riskMetrics = new Map();
    this.portfolioInvestments = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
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
      status: insertInvestment.status || "active"
    };
    this.portfolioInvestments.set(id, investment);
    return investment;
  }
}

export const storage = new MemStorage();
