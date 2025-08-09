import express from 'express';
import { z } from 'zod';
import { generateMockData } from '../data/mockGenerator';

const router = express.Router();

// Mock data store (in production, this would be a database)
let projectsData = generateMockData.projects(50);
let riskMetricsData = generateMockData.riskMetrics();
let fxRatesData = generateMockData.fxRates();
let newsData = generateMockData.news(20);
let policyUpdatesData = generateMockData.policyUpdates(15);

// Request validation schemas
const ProjectQuerySchema = z.object({
  country: z.string().optional(),
  sector: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0)
});

const NewsQuerySchema = z.object({
  country: z.string().optional(),
  sector: z.string().optional(),
  limit: z.coerce.number().min(1).max(50).default(20),
  offset: z.coerce.number().min(0).default(0)
});

const FXQuerySchema = z.object({
  pairs: z.string().optional()
});

// Middleware for request validation
const validateQuery = (schema: z.ZodSchema) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: 'Invalid query parameters',
          details: error.errors
        });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };
};

// Projects endpoints
router.get('/projects', validateQuery(ProjectQuerySchema), (req, res) => {
  const { country, sector, limit, offset } = req.query as any;
  
  let filteredProjects = projectsData;
  
  if (country && country !== 'all') {
    filteredProjects = filteredProjects.filter(p => 
      p.country.toLowerCase().includes(country.toLowerCase())
    );
  }
  
  if (sector && sector !== 'all') {
    filteredProjects = filteredProjects.filter(p => 
      p.sector.toLowerCase().includes(sector.toLowerCase())
    );
  }
  
  const paginatedProjects = filteredProjects.slice(offset, offset + limit);
  
  res.json({
    data: paginatedProjects,
    total: filteredProjects.length,
    limit,
    offset
  });
});

router.get('/projects/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const project = projectsData.find(p => p.id === id);
  
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  res.json(project);
});

// Risk metrics endpoints
router.get('/metrics/risk', (req, res) => {
  const { country } = req.query;
  
  // In a real implementation, this would filter by country
  // For now, return global metrics with some variation based on country
  const metrics = { ...riskMetricsData };
  
  if (country) {
    // Add some country-specific variation
    Object.keys(metrics).forEach(key => {
      const baseScore = metrics[key].score;
      const variation = (Math.random() - 0.5) * 2; // -1 to +1
      metrics[key] = {
        ...metrics[key],
        score: Math.max(0, Math.min(10, baseScore + variation))
      };
    });
  }
  
  res.json(metrics);
});

router.get('/metrics/risk/:category/history', (req, res) => {
  const { category } = req.params;
  const { country, days = 30 } = req.query;
  
  // Generate mock historical data
  const history = [];
  const baseScore = riskMetricsData[category]?.score || 5;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Add some realistic variation
    const variation = (Math.random() - 0.5) * 1.5;
    const score = Math.max(0, Math.min(10, baseScore + variation));
    
    history.push({
      date: date.toISOString().split('T')[0],
      score: parseFloat(score.toFixed(2))
    });
  }
  
  res.json(history);
});

// FX rates endpoints
router.get('/finance/fx', validateQuery(FXQuerySchema), (req, res) => {
  const { pairs } = req.query as any;
  
  let rates = fxRatesData;
  
  if (pairs) {
    const requestedPairs = pairs.split(',').map((p: string) => p.trim().toUpperCase());
    rates = rates.filter(rate => requestedPairs.includes(rate.pair));
  }
  
  // Add some real-time variation to simulate live data
  rates = rates.map(rate => ({
    ...rate,
    rate: rate.rate * (1 + (Math.random() - 0.5) * 0.02), // ±1% variation
    timestamp: new Date().toISOString()
  }));
  
  res.json(rates);
});

router.get('/finance/fx/:pair/history', (req, res) => {
  const { pair } = req.params;
  const { days = 30 } = req.query;
  
  const baseRate = fxRatesData.find(r => r.pair === pair.toUpperCase())?.rate || 1;
  const history = [];
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Simulate realistic FX movement
    const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
    const rate = baseRate * (1 + variation);
    const high = rate * (1 + Math.random() * 0.02);
    const low = rate * (1 - Math.random() * 0.02);
    
    history.push({
      date: date.toISOString().split('T')[0],
      rate: parseFloat(rate.toFixed(4)),
      high: parseFloat(high.toFixed(4)),
      low: parseFloat(low.toFixed(4))
    });
  }
  
  res.json(history);
});

// News endpoints
router.get('/news', validateQuery(NewsQuerySchema), (req, res) => {
  const { country, sector, limit, offset } = req.query as any;
  
  let filteredNews = newsData;
  
  if (country) {
    filteredNews = filteredNews.filter(n => 
      n.country.toLowerCase().includes(country.toLowerCase())
    );
  }
  
  if (sector) {
    filteredNews = filteredNews.filter(n => 
      n.sector.toLowerCase().includes(sector.toLowerCase())
    );
  }
  
  const paginatedNews = filteredNews.slice(offset, offset + limit);
  
  res.json({
    data: paginatedNews,
    total: filteredNews.length,
    limit,
    offset
  });
});

// Policy updates endpoints
router.get('/policy/updates', (req, res) => {
  const { country } = req.query;
  
  let updates = policyUpdatesData;
  
  if (country) {
    updates = updates.filter(u => 
      u.country.toLowerCase().includes(country.toLowerCase())
    );
  }
  
  res.json(updates);
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

// Error handling middleware
router.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('API Error:', err);
  
  if (err instanceof z.ZodError) {
    return res.status(400).json({
      error: 'Validation error',
      details: err.errors
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

export default router;