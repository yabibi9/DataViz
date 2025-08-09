// Environment configuration with validation
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default(5000),
  
  // External API Keys (optional)
  FX_API_URL: z.string().optional(),
  FX_API_KEY: z.string().optional(),
  NEWS_API_URL: z.string().optional(),
  NEWS_API_KEY: z.string().optional(),
  MAPBOX_TOKEN: z.string().optional(),
  
  // Database
  DATABASE_URL: z.string().optional(),
  
  // Security
  JWT_SECRET: z.string().optional(),
  SESSION_SECRET: z.string().optional(),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default(1000),
  
  // WebSocket
  WS_HEARTBEAT_INTERVAL: z.string().transform(Number).default(30000)
});

export const env = envSchema.parse(process.env);

// Check for missing API keys and log warnings
export const getDataSourceStatus = () => {
  const status = {
    fx: {
      live: !!(env.FX_API_URL && env.FX_API_KEY),
      source: env.FX_API_URL || 'Mock Data'
    },
    news: {
      live: !!(env.NEWS_API_URL && env.NEWS_API_KEY),
      source: env.NEWS_API_URL || 'Mock Data'
    },
    maps: {
      live: !!env.MAPBOX_TOKEN,
      source: env.MAPBOX_TOKEN ? 'Mapbox' : 'Mock Data'
    }
  };
  
  if (env.NODE_ENV === 'development') {
    console.log('Data Source Status:', JSON.stringify(status, null, 2));
  }
  
  return status;
};

export default env;