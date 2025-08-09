// API service layer for AfroRisk platform
import { z } from 'zod';

// Base API configuration
const API_BASE = import.meta.env.VITE_API_URL || '/api';
const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:5000';

// Zod schemas for type-safe API responses
export const ProjectSchema = z.object({
  id: z.number(),
  title: z.string(),
  sector: z.string(),
  country: z.string(),
  fundingRequired: z.string(),
  stage: z.string(),
  riskRating: z.string(),
  expectedReturn: z.string(),
  timeline: z.string(),
  blendedFinance: z.boolean(),
  impact: z.record(z.string()),
  progress: z.number(),
  icon: z.string(),
  status: z.string(),
  description: z.string(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});

export const RiskMetricSchema = z.object({
  category: z.string(),
  score: z.number(),
  trend: z.enum(['improving', 'stable', 'declining']),
  change: z.string(),
  lastUpdated: z.string()
});

export const FXRateSchema = z.object({
  pair: z.string(),
  rate: z.number(),
  bid: z.number(),
  ask: z.number(),
  change: z.number(),
  changePercent: z.number(),
  timestamp: z.string(),
  provider: z.string().optional()
});

export const NewsItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  content: z.string().optional(),
  country: z.string(),
  sector: z.string(),
  source: z.string(),
  publishedAt: z.string(),
  impact: z.enum(['high', 'medium', 'low']),
  tags: z.array(z.string())
});

export const PolicyUpdateSchema = z.object({
  id: z.string(),
  country: z.string(),
  title: z.string(),
  description: z.string(),
  sector: z.string(),
  impact: z.enum(['high', 'medium', 'low']),
  status: z.enum(['implemented', 'pending', 'under-review']),
  effectiveDate: z.string(),
  publishedAt: z.string()
});

// Type exports
export type Project = z.infer<typeof ProjectSchema>;
export type RiskMetric = z.infer<typeof RiskMetricSchema>;
export type FXRate = z.infer<typeof FXRateSchema>;
export type NewsItem = z.infer<typeof NewsItemSchema>;
export type PolicyUpdate = z.infer<typeof PolicyUpdateSchema>;

// API Error handling
export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  schema?: z.ZodSchema<T>
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData.code
      );
    }

    const data = await response.json();
    
    // Validate response with Zod schema if provided
    if (schema) {
      return schema.parse(data);
    }
    
    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    // Network or parsing errors
    throw new APIError(
      error instanceof Error ? error.message : 'Network request failed',
      0
    );
  }
}

// Projects API
export const projectsApi = {
  getAll: (params?: {
    country?: string;
    sector?: string;
    limit?: number;
    offset?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    return apiRequest<Project[]>(
      `/projects?${searchParams.toString()}`,
      {},
      z.array(ProjectSchema)
    );
  },

  getById: (id: number) =>
    apiRequest<Project>(`/projects/${id}`, {}, ProjectSchema),

  create: (project: Omit<Project, 'id'>) =>
    apiRequest<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    }, ProjectSchema),

  update: (id: number, updates: Partial<Project>) =>
    apiRequest<Project>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }, ProjectSchema),

  delete: (id: number) =>
    apiRequest<{ success: boolean }>(`/projects/${id}`, {
      method: 'DELETE',
    })
};

// Risk Metrics API
export const riskApi = {
  getMetrics: (country?: string) => {
    const params = country ? `?country=${country}` : '';
    return apiRequest<Record<string, RiskMetric>>(
      `/metrics/risk${params}`,
      {},
      z.record(RiskMetricSchema)
    );
  },

  getHistory: (category: string, country: string, days: number = 30) =>
    apiRequest<Array<{ date: string; score: number }>>(
      `/metrics/risk/${category}/history?country=${country}&days=${days}`
    )
};

// FX Rates API
export const fxApi = {
  getRates: (pairs?: string[]) => {
    const pairsList = pairs?.join(',') || 'USDNGN,EURGHS,USDKES,USDZAR,EUREGY,USDRWF';
    return apiRequest<FXRate[]>(
      `/finance/fx?pairs=${pairsList}`,
      {},
      z.array(FXRateSchema)
    );
  },

  getHistory: (pair: string, days: number = 30) =>
    apiRequest<Array<{ date: string; rate: number; high: number; low: number }>>(
      `/finance/fx/${pair}/history?days=${days}`
    )
};

// News API
export const newsApi = {
  getNews: (params?: {
    country?: string;
    sector?: string;
    limit?: number;
    offset?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    return apiRequest<NewsItem[]>(
      `/news?${searchParams.toString()}`,
      {},
      z.array(NewsItemSchema)
    );
  }
};

// Policy Updates API
export const policyApi = {
  getUpdates: (country?: string) => {
    const params = country ? `?country=${country}` : '';
    return apiRequest<PolicyUpdate[]>(
      `/policy/updates${params}`,
      {},
      z.array(PolicyUpdateSchema)
    );
  }
};

// WebSocket connections for live data
export class LiveDataConnection {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(
    private endpoint: string,
    private onMessage: (data: any) => void,
    private onError?: (error: Event) => void
  ) {}

  connect() {
    try {
      this.ws = new WebSocket(`${WS_BASE}${this.endpoint}`);
      
      this.ws.onopen = () => {
        console.log(`WebSocket connected to ${this.endpoint}`);
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.onMessage(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.onError?.(error);
      };

      this.ws.onclose = () => {
        console.log(`WebSocket disconnected from ${this.endpoint}`);
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }
}

// Live data subscriptions
export const liveData = {
  subscribeToRiskUpdates: (onUpdate: (data: any) => void) =>
    new LiveDataConnection('/live/risk', onUpdate),

  subscribeToFXUpdates: (onUpdate: (data: any) => void) =>
    new LiveDataConnection('/live/fx', onUpdate),

  subscribeToNewsUpdates: (onUpdate: (data: any) => void) =>
    new LiveDataConnection('/live/news', onUpdate)
};

export default {
  projects: projectsApi,
  risk: riskApi,
  fx: fxApi,
  news: newsApi,
  policy: policyApi,
  live: liveData
};