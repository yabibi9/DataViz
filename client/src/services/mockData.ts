// Mock data service with simulated latency for realistic UX
import { Project, RiskMetric, User } from '../../../shared/schema';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Extended project data with all required fields
const mockProjects: Project[] = [
  {
    id: '1',
    title: 'Lagos Solar Farm Initiative',
    description: 'Large-scale solar energy project providing clean power to 500,000 residents in Lagos State',
    country: 'Nigeria',
    sector: 'Renewable Energy',
    fundingRequired: 45000000,
    fundingRaised: 32000000,
    expectedReturn: '12-15%',
    timeline: '24 months',
    riskLevel: 'medium',
    impact: {
      jobsCreated: '2,500 direct jobs',
      co2Reduced: '150,000 tons/year',
      peopleImpacted: '500,000 residents'
    },
    status: 'Investment Ready',
    progress: 75,
    tags: ['Renewable Energy', 'Infrastructure', 'Job Creation'],
    documents: [
      { name: 'Project Feasibility Study.pdf', size: '2.4 MB', type: 'pdf' },
      { name: 'Environmental Impact Assessment.pdf', size: '1.8 MB', type: 'pdf' },
      { name: 'Financial Projections.xlsx', size: '856 KB', type: 'xlsx' }
    ],
    stakeholders: [
      { name: 'Lagos State Government', role: 'Primary Partner', contact: 'infrastructure@lagosstate.gov.ng' },
      { name: 'African Development Bank', role: 'Lead Investor', contact: 'projects@afdb.org' },
      { name: 'SolarTech Nigeria Ltd', role: 'Implementation Partner', contact: 'partnerships@solartech.ng' }
    ],
    timeline_milestones: [
      { phase: 'Planning & Permits', status: 'completed', date: '2024-03-15' },
      { phase: 'Land Acquisition', status: 'completed', date: '2024-06-20' },
      { phase: 'Construction Phase 1', status: 'in_progress', date: '2024-09-10' },
      { phase: 'Grid Connection', status: 'pending', date: '2025-02-15' },
      { phase: 'Commercial Operation', status: 'pending', date: '2025-06-01' }
    ],
    financial_details: {
      totalCost: 45000000,
      equityRequired: 18000000,
      debtFinancing: 27000000,
      expectedIRR: '14.2%',
      paybackPeriod: '8.5 years',
      dscr: 1.45
    },
    risk_assessment: {
      political: 6.8,
      currency: 7.2,
      regulatory: 5.9,
      operational: 6.1
    }
  },
  {
    id: '2',
    title: 'Ghana AgriTech Cooperative Platform',
    description: 'Digital platform connecting 50,000 smallholder farmers with markets, finance, and agricultural services',
    country: 'Ghana',
    sector: 'Agriculture Tech',
    fundingRequired: 12000000,
    fundingRaised: 8500000,
    expectedReturn: '18-22%',
    timeline: '18 months',
    riskLevel: 'low',
    impact: {
      farmersSupported: '50,000 farmers',
      yieldIncrease: '35% average increase',
      incomeGrowth: '$2,400 avg annual increase'
    },
    status: 'Blended Finance',
    progress: 65,
    tags: ['Agriculture', 'Technology', 'Financial Inclusion'],
    documents: [
      { name: 'Market Analysis Report.pdf', size: '3.2 MB', type: 'pdf' },
      { name: 'Technology Architecture.pdf', size: '1.1 MB', type: 'pdf' },
      { name: 'Impact Measurement Framework.xlsx', size: '645 KB', type: 'xlsx' }
    ],
    stakeholders: [
      { name: 'Ministry of Agriculture - Ghana', role: 'Government Partner', contact: 'agritech@mofa.gov.gh' },
      { name: 'Grameen Foundation', role: 'Impact Investor', contact: 'africa@grameenfoundation.org' },
      { name: 'AgriConnect Ghana', role: 'Technology Partner', contact: 'partnerships@agriconnect.gh' }
    ],
    timeline_milestones: [
      { phase: 'Platform Development', status: 'completed', date: '2024-01-30' },
      { phase: 'Pilot Program', status: 'completed', date: '2024-05-15' },
      { phase: 'Farmer Onboarding', status: 'in_progress', date: '2024-08-01' },
      { phase: 'Market Integration', status: 'in_progress', date: '2024-11-01' },
      { phase: 'Full Launch', status: 'pending', date: '2025-03-01' }
    ],
    financial_details: {
      totalCost: 12000000,
      equityRequired: 4800000,
      debtFinancing: 7200000,
      expectedIRR: '19.8%',
      paybackPeriod: '6.2 years',
      dscr: 1.82
    },
    risk_assessment: {
      political: 4.2,
      currency: 5.8,
      regulatory: 4.5,
      operational: 5.1
    }
  },
  {
    id: '3',
    title: 'Nairobi Affordable Housing Complex',
    description: 'Mixed-income housing development providing 2,500 affordable units with integrated community services',
    country: 'Kenya',
    sector: 'Infrastructure',
    fundingRequired: 85000000,
    fundingRaised: 51000000,
    expectedReturn: '10-13%',
    timeline: '36 months',
    riskLevel: 'medium',
    impact: {
      householdsHoused: '2,500 families',
      jobsCreated: '3,200 construction jobs',
      communityServices: '5 schools, 2 clinics'
    },
    status: 'Due Diligence',
    progress: 45,
    tags: ['Infrastructure', 'Housing', 'Urban Development'],
    documents: [
      { name: 'Urban Planning Report.pdf', size: '4.1 MB', type: 'pdf' },
      { name: 'Construction Timeline.pdf', size: '2.3 MB', type: 'pdf' },
      { name: 'Social Impact Study.pdf', size: '2.8 MB', type: 'pdf' }
    ],
    stakeholders: [
      { name: 'Nairobi City County', role: 'Government Partner', contact: 'housing@nairobi.go.ke' },
      { name: 'International Finance Corporation', role: 'Lead Financier', contact: 'africa@ifc.org' },
      { name: 'Habitat for Humanity Kenya', role: 'Implementation Partner', contact: 'kenya@habitat.org' }
    ],
    timeline_milestones: [
      { phase: 'Site Preparation', status: 'completed', date: '2024-02-01' },
      { phase: 'Infrastructure Development', status: 'in_progress', date: '2024-07-01' },
      { phase: 'Foundation Construction', status: 'in_progress', date: '2024-10-01' },
      { phase: 'Building Construction', status: 'pending', date: '2025-01-15' },
      { phase: 'Community Facilities', status: 'pending', date: '2025-09-01' }
    ],
    financial_details: {
      totalCost: 85000000,
      equityRequired: 25500000,
      debtFinancing: 59500000,
      expectedIRR: '11.6%',
      paybackPeriod: '12.5 years',
      dscr: 1.28
    },
    risk_assessment: {
      political: 5.5,
      currency: 6.8,
      regulatory: 6.2,
      operational: 7.1
    }
  }
];

// Analytics mock data
const mockAnalytics = {
  keyMetrics: {
    activeProjects: { value: 247, change: '+12%', trend: 'up' },
    totalInvestment: { value: 12.4, unit: 'B', change: '+8.5%', trend: 'up' },
    riskIndex: { value: 6.8, change: '0.2', trend: 'stable' },
    countries: { value: 24, change: '+2', trend: 'up' }
  },
  sectorPerformance: [
    { sector: 'Renewable Energy', value: 87, change: '+12%', projects: 45, investment: 2.8 },
    { sector: 'Agriculture Tech', value: 72, change: '+8%', projects: 32, investment: 1.2 },
    { sector: 'Infrastructure', value: 68, change: '+5%', projects: 28, investment: 4.1 },
    { sector: 'Healthcare', value: 64, change: '+15%', projects: 19, investment: 0.9 },
    { sector: 'Financial Services', value: 59, change: '+3%', projects: 15, investment: 0.7 }
  ],
  riskAssessment: [
    { category: 'Political Risk', score: 7.2, trend: 'stable', impact: 'Medium' },
    { category: 'Currency Risk', score: 6.8, trend: 'improving', impact: 'Medium' },
    { category: 'Regulatory Risk', score: 5.9, trend: 'improving', impact: 'Low' },
    { category: 'Operational Risk', score: 6.4, trend: 'declining', impact: 'Medium' }
  ],
  regionalData: {
    westAfrica: {
      countries: ['Nigeria', 'Ghana', 'Senegal', 'Ivory Coast'],
      totalProjects: 94,
      totalInvestment: 5.8,
      avgRisk: 6.2,
      topPerformers: [
        { country: 'Nigeria', growth: '+15.2%', projects: 47 },
        { country: 'Ghana', growth: '+12.8%', projects: 29 },
        { country: 'Senegal', growth: '+9.4%', projects: 18 }
      ]
    }
  }
};

export const mockApi = {
  // Projects API
  async getProjects(filters: any = {}) {
    await delay(1500); // Simulate network latency
    let filteredProjects = [...mockProjects];
    
    if (filters.status && filters.status !== 'All') {
      filteredProjects = filteredProjects.filter(p => p.status === filters.status);
    }
    if (filters.sector && filters.sector !== 'All') {
      filteredProjects = filteredProjects.filter(p => p.sector === filters.sector);
    }
    if (filters.country && filters.country !== 'All') {
      filteredProjects = filteredProjects.filter(p => p.country === filters.country);
    }
    if (filters.riskLevel && filters.riskLevel !== 'All') {
      filteredProjects = filteredProjects.filter(p => p.riskLevel === filters.riskLevel);
    }
    
    return {
      data: filteredProjects,
      total: filteredProjects.length,
      page: filters.page || 1,
      limit: filters.limit || 10
    };
  },

  async getProject(id: string) {
    await delay(1000);
    const project = mockProjects.find(p => p.id === id);
    if (!project) throw new Error('Project not found');
    return project;
  },

  // Analytics API
  async getAnalytics(panel?: string) {
    await delay(800);
    return mockAnalytics;
  },

  async getSectorPerformance() {
    await delay(600);
    return mockAnalytics.sectorPerformance;
  },

  async getRiskAssessment() {
    await delay(700);
    return mockAnalytics.riskAssessment;
  },

  // Actions
  async expressInterest(projectId: string, userEmail: string) {
    await delay(500);
    return { success: true, message: 'Interest registered successfully' };
  },

  async bookmarkProject(projectId: string) {
    await delay(300);
    return { success: true, message: 'Project bookmarked' };
  },

  async downloadProject(projectId: string, format: 'pdf' | 'csv') {
    await delay(1200);
    return { success: true, downloadUrl: `/api/downloads/${projectId}.${format}` };
  }
};

export default mockApi;