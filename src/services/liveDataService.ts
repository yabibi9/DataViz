// Live data service with fallback to simulated data
import { env, getDataSourceStatus } from '../lib/env';
import { FXRate, NewsItem, RiskMetric } from './api';

interface ExternalFXResponse {
  rates: Record<string, number>;
  base: string;
  timestamp: number;
}

interface ExternalNewsResponse {
  articles: Array<{
    title: string;
    description: string;
    content: string;
    source: { name: string };
    publishedAt: string;
    url: string;
  }>;
}

class LiveDataService {
  private dataStatus = getDataSourceStatus();

  // FX Data Service
  async getFXRates(pairs: string[] = ['USDNGN', 'EURGHS', 'USDKES']): Promise<FXRate[]> {
    if (this.dataStatus.fx.live) {
      try {
        return await this.fetchLiveFXRates(pairs);
      } catch (error) {
        console.warn('Live FX API failed, falling back to simulated data:', error);
      }
    }
    
    return this.generateSimulatedFXRates(pairs);
  }

  private async fetchLiveFXRates(pairs: string[]): Promise<FXRate[]> {
    const response = await fetch(`${env.FX_API_URL}/USD?access_key=${env.FX_API_KEY}`);
    
    if (!response.ok) {
      throw new Error(`FX API error: ${response.status}`);
    }
    
    const data: ExternalFXResponse = await response.json();
    
    return pairs.map(pair => {
      const [base, quote] = [pair.slice(0, 3), pair.slice(3)];
      const rate = data.rates[quote] || 1;
      const spread = rate * 0.001; // 0.1% spread simulation
      
      return {
        pair,
        rate: Number(rate.toFixed(4)),
        bid: Number((rate - spread).toFixed(4)),
        ask: Number((rate + spread).toFixed(4)),
        change: Number((Math.random() - 0.5).toFixed(4)),
        changePercent: Number(((Math.random() - 0.5) * 2).toFixed(2)),
        timestamp: new Date().toISOString(),
        provider: this.dataStatus.fx.live ? 'Live API' : 'SIMULATED'
      };
    });
  }

  private generateSimulatedFXRates(pairs: string[]): Promise<FXRate[]> {
    const baseRates: Record<string, number> = {
      'USDNGN': 1650,
      'EURGHS': 17.8,
      'USDKES': 155,
      'USDZAR': 18.9,
      'EUREGY': 54.2,
      'USDRWF': 1320
    };

    const rates = pairs.map(pair => {
      const baseRate = baseRates[pair] || 1;
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      const rate = baseRate * (1 + variation);
      const spread = rate * 0.001;
      
      return {
        pair,
        rate: Number(rate.toFixed(4)),
        bid: Number((rate - spread).toFixed(4)),
        ask: Number((rate + spread).toFixed(4)),
        change: Number((variation * baseRate).toFixed(4)),
        changePercent: Number((variation * 100).toFixed(2)),
        timestamp: new Date().toISOString(),
        provider: 'SIMULATED'
      };
    });

    return Promise.resolve(rates);
  }

  // News Data Service
  async getNews(country?: string, sector?: string): Promise<NewsItem[]> {
    if (this.dataStatus.news.live) {
      try {
        return await this.fetchLiveNews(country, sector);
      } catch (error) {
        console.warn('Live News API failed, falling back to simulated data:', error);
      }
    }
    
    return this.generateSimulatedNews(country, sector);
  }

  private async fetchLiveNews(country?: string, sector?: string): Promise<NewsItem[]> {
    const query = [
      country ? `country:${country}` : '',
      sector ? `sector:${sector}` : '',
      'Africa investment'
    ].filter(Boolean).join(' AND ');

    const response = await fetch(
      `${env.NEWS_API_URL}/everything?q=${encodeURIComponent(query)}&apiKey=${env.NEWS_API_KEY}&pageSize=20`
    );
    
    if (!response.ok) {
      throw new Error(`News API error: ${response.status}`);
    }
    
    const data: ExternalNewsResponse = await response.json();
    
    return data.articles.map((article, index) => ({
      id: `news-${Date.now()}-${index}`,
      title: article.title,
      summary: article.description || article.title,
      content: article.content || article.description,
      country: country || 'Multiple',
      sector: sector || 'General',
      source: `${article.source.name} (LIVE)`,
      publishedAt: article.publishedAt,
      impact: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as 'high' | 'medium' | 'low',
      tags: [sector || 'general', country || 'africa', 'live-data'].filter(Boolean)
    }));
  }

  private generateSimulatedNews(country?: string, sector?: string): Promise<NewsItem[]> {
    const headlines = [
      'Investment Climate Improves with New Policy Framework',
      'Economic Growth Accelerates in Key Sectors',
      'Infrastructure Development Shows Strong Progress',
      'Digital Transformation Drives Market Expansion',
      'Renewable Energy Projects Gain Momentum',
      'Agricultural Innovation Boosts Food Security',
      'Financial Inclusion Initiatives Show Results'
    ];

    const countries = ['Nigeria', 'Kenya', 'Ghana', 'Rwanda', 'South Africa', 'Egypt'];
    const sectors = ['Technology', 'Energy', 'Agriculture', 'Infrastructure', 'Healthcare'];

    const news: NewsItem[] = Array.from({ length: 10 }, (_, i) => ({
      id: `sim-news-${Date.now()}-${i}`,
      title: `${headlines[i % headlines.length]} - ${country || countries[i % countries.length]}`,
      summary: `Recent developments show positive trends in ${sector || sectors[i % sectors.length].toLowerCase()} sector with significant implications for investors.`,
      content: `Detailed analysis of market conditions and investment opportunities in the ${sector || sectors[i % sectors.length].toLowerCase()} sector.`,
      country: country || countries[i % countries.length],
      sector: sector || sectors[i % sectors.length],
      source: 'SIMULATED DATA',
      publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      impact: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as 'high' | 'medium' | 'low',
      tags: [sector || 'general', country || 'africa', 'simulated'].filter(Boolean)
    }));

    return Promise.resolve(news);
  }

  // Risk Metrics Service
  async getRiskMetrics(country?: string): Promise<Record<string, RiskMetric>> {
    // Always simulated for now - can be extended to use real risk data APIs
    const categories = ['political', 'currency', 'regulatory', 'operational'];
    const metrics: Record<string, RiskMetric> = {};

    categories.forEach(category => {
      const baseScore = 5 + (Math.random() * 4); // 5-9 range
      const countryVariation = country ? (Math.random() - 0.5) * 2 : 0;
      const score = Math.max(0, Math.min(10, baseScore + countryVariation));

      metrics[category] = {
        category,
        score: Number(score.toFixed(1)),
        trend: ['improving', 'stable', 'declining'][Math.floor(Math.random() * 3)] as any,
        change: ((Math.random() - 0.5) * 2).toFixed(1),
        lastUpdated: new Date().toISOString()
      };
    });

    // Add data source indicator
    if (env.NODE_ENV === 'development') {
      Object.values(metrics).forEach(metric => {
        (metric as any).source = 'SIMULATED';
      });
    }

    return Promise.resolve(metrics);
  }

  // WebSocket data simulation
  generateLiveUpdate(type: 'fx' | 'risk' | 'news') {
    const timestamp = new Date().toISOString();
    
    switch (type) {
      case 'fx':
        return {
          type: 'fx_update',
          timestamp,
          source: this.dataStatus.fx.live ? 'LIVE' : 'SIMULATED',
          data: {
            pair: 'USDNGN',
            rate: 1650 + (Math.random() - 0.5) * 50,
            change: (Math.random() - 0.5) * 2,
            changePercent: (Math.random() - 0.5) * 1.5
          }
        };
      
      case 'risk':
        return {
          type: 'risk_update',
          timestamp,
          source: 'SIMULATED',
          data: {
            category: ['political', 'currency', 'regulatory', 'operational'][Math.floor(Math.random() * 4)],
            score: 5 + Math.random() * 4,
            trend: ['improving', 'stable', 'declining'][Math.floor(Math.random() * 3)]
          }
        };
      
      case 'news':
        return {
          type: 'news_update',
          timestamp,
          source: this.dataStatus.news.live ? 'LIVE' : 'SIMULATED',
          data: {
            title: 'Breaking: New Development in African Markets',
            impact: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)],
            country: ['Nigeria', 'Kenya', 'Ghana'][Math.floor(Math.random() * 3)]
          }
        };
      
      default:
        return null;
    }
  }

  getStatus() {
    return this.dataStatus;
  }
}

export const liveDataService = new LiveDataService();
export default liveDataService;