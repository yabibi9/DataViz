// Mock data generator for development and testing

const countries = [
  'Nigeria', 'Kenya', 'Ghana', 'Rwanda', 'South Africa', 'Egypt', 
  'Morocco', 'Ethiopia', 'Tanzania', 'Uganda', 'Senegal', 'Botswana'
];

const sectors = [
  'Renewable Energy', 'Agriculture', 'Infrastructure', 'Technology', 
  'Healthcare', 'Education', 'Financial Services', 'Manufacturing'
];

const riskCategories = ['political', 'currency', 'regulatory', 'operational'];

const newsCategories = ['policy', 'economic', 'market', 'sector'];

const generateRandomDate = (daysBack: number = 365) => {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
  return date.toISOString();
};

const generateRandomNumber = (min: number, max: number, decimals: number = 0) => {
  const num = Math.random() * (max - min) + min;
  return Number(num.toFixed(decimals));
};

const getRandomItem = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

export const generateMockData = {
  projects: (count: number = 50) => {
    const projects = [];
    
    for (let i = 1; i <= count; i++) {
      const sector = getRandomItem(sectors);
      const country = getRandomItem(countries);
      const fundingRequired = generateRandomNumber(100000, 50000000);
      const progress = generateRandomNumber(0, 100);
      
      projects.push({
        id: i,
        title: `${sector} Project ${i} - ${country}`,
        sector,
        country,
        fundingRequired: `$${(fundingRequired / 1000000).toFixed(1)}M`,
        stage: getRandomItem(['Pre-seed', 'Seed', 'Series A', 'Series B', 'Growth']),
        riskRating: getRandomItem(['Low', 'Medium', 'High']),
        expectedReturn: `${generateRandomNumber(8, 25, 1)}%`,
        timeline: `${generateRandomNumber(12, 60)} months`,
        blendedFinance: Math.random() > 0.5,
        impact: {
          jobs: `${generateRandomNumber(100, 10000)} jobs created`,
          [sector === 'Renewable Energy' ? 'powerGenerated' : 
           sector === 'Agriculture' ? 'farmersReached' :
           sector === 'Healthcare' ? 'patientsServed' : 'beneficiaries']: 
           `${generateRandomNumber(1000, 100000)} ${
             sector === 'Renewable Energy' ? 'MW capacity' :
             sector === 'Agriculture' ? 'farmers' :
             sector === 'Healthcare' ? 'patients' : 'people'
           }`,
          sustainability: `${generateRandomNumber(10, 100)}% improvement`
        },
        progress,
        icon: sector === 'Renewable Energy' ? '⚡' :
              sector === 'Agriculture' ? '🌾' :
              sector === 'Infrastructure' ? '🏗️' :
              sector === 'Technology' ? '💻' :
              sector === 'Healthcare' ? '🏥' : '📊',
        status: progress > 80 ? 'Active' : progress > 50 ? 'In Progress' : 'Planning',
        description: `Innovative ${sector.toLowerCase()} project in ${country} focused on sustainable development and economic growth.`,
        createdAt: generateRandomDate(180),
        updatedAt: generateRandomDate(30)
      });
    }
    
    return projects;
  },

  riskMetrics: () => {
    const metrics: Record<string, any> = {};
    
    riskCategories.forEach(category => {
      metrics[category] = {
        category,
        score: generateRandomNumber(4, 9, 1),
        trend: getRandomItem(['improving', 'stable', 'declining']),
        change: generateRandomNumber(-2, 2, 1).toFixed(1),
        lastUpdated: new Date().toISOString()
      };
    });
    
    return metrics;
  },

  fxRates: () => {
    const pairs = [
      { pair: 'USDNGN', base: 'USD', quote: 'NGN', rate: 1650 },
      { pair: 'EURGHS', base: 'EUR', quote: 'GHS', rate: 17.8 },
      { pair: 'USDKES', base: 'USD', quote: 'KES', rate: 155 },
      { pair: 'USDZAR', base: 'USD', quote: 'ZAR', rate: 18.9 },
      { pair: 'EUREGY', base: 'EUR', quote: 'EGP', rate: 54.2 },
      { pair: 'USDRWF', base: 'USD', quote: 'RWF', rate: 1320 }
    ];
    
    return pairs.map(pair => {
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      const rate = pair.rate * (1 + variation);
      const spread = rate * 0.001; // 0.1% spread
      
      return {
        pair: pair.pair,
        rate: Number(rate.toFixed(4)),
        bid: Number((rate - spread).toFixed(4)),
        ask: Number((rate + spread).toFixed(4)),
        change: Number((variation * pair.rate).toFixed(4)),
        changePercent: Number((variation * 100).toFixed(2)),
        timestamp: new Date().toISOString(),
        provider: getRandomItem(['Standard Bank', 'Ecobank', 'Equity Bank', 'FirstRand', 'NBE', 'BNR'])
      };
    });
  },

  news: (count: number = 20) => {
    const news = [];
    const headlines = [
      'New Investment Framework Announced',
      'Economic Growth Accelerates',
      'Digital Infrastructure Expansion',
      'Renewable Energy Milestone Reached',
      'Agricultural Productivity Increases',
      'Financial Inclusion Initiative Launched',
      'Healthcare Access Improves',
      'Education Technology Adoption Grows'
    ];
    
    for (let i = 1; i <= count; i++) {
      const country = getRandomItem(countries);
      const sector = getRandomItem(sectors);
      const impact = getRandomItem(['high', 'medium', 'low']);
      
      news.push({
        id: `news-${i}`,
        title: `${getRandomItem(headlines)} in ${country}`,
        summary: `Recent developments in ${sector.toLowerCase()} sector show positive trends for investors and stakeholders in ${country}.`,
        content: `Detailed analysis of the ${sector.toLowerCase()} sector developments in ${country}, including policy implications and market opportunities.`,
        country,
        sector,
        source: getRandomItem(['Reuters', 'Bloomberg', 'Financial Times', 'African Business', 'The Africa Report']),
        publishedAt: generateRandomDate(7),
        impact,
        tags: [sector.toLowerCase(), country.toLowerCase(), 'investment', 'development']
      });
    }
    
    return news;
  },

  policyUpdates: (count: number = 15) => {
    const updates = [];
    const policyTypes = [
      'Investment Incentive Program',
      'Regulatory Framework Update',
      'Tax Reform Initiative',
      'Infrastructure Development Act',
      'Digital Economy Strategy',
      'Green Finance Framework',
      'SME Support Program',
      'Foreign Exchange Regulation'
    ];
    
    for (let i = 1; i <= count; i++) {
      const country = getRandomItem(countries);
      const sector = getRandomItem(sectors);
      const status = getRandomItem(['implemented', 'pending', 'under-review']);
      
      updates.push({
        id: `policy-${i}`,
        country,
        title: `${getRandomItem(policyTypes)} - ${country}`,
        description: `New policy framework to enhance ${sector.toLowerCase()} sector development and attract foreign investment.`,
        sector,
        impact: getRandomItem(['high', 'medium', 'low']),
        status,
        effectiveDate: generateRandomDate(90),
        publishedAt: generateRandomDate(30)
      });
    }
    
    return updates;
  },

  marketData: () => ({
    totalProjects: 247,
    totalFunding: '$12.3B',
    avgRiskReduction: '23%',
    activeInvestors: 1456,
    successRate: '87%'
  }),

  sectorPerformance: () => [
    { 
      sector: 'Renewable Energy', 
      score: 8.4, 
      trend: '+0.7', 
      icon: '⚡',
      projects: 45,
      funding: '$1.2B',
      growth: 23.5
    },
    { 
      sector: 'Agriculture', 
      score: 7.8, 
      trend: '+0.3', 
      icon: '🌾',
      projects: 67,
      funding: '$890M',
      growth: 18.2
    },
    { 
      sector: 'Infrastructure', 
      score: 7.2, 
      trend: '+0.5', 
      icon: '🏗️',
      projects: 23,
      funding: '$2.1B',
      growth: 15.8
    },
    { 
      sector: 'Technology', 
      score: 8.9, 
      trend: '+1.2', 
      icon: '💻',
      projects: 89,
      funding: '$650M',
      growth: 34.7
    },
    { 
      sector: 'Healthcare', 
      score: 6.8, 
      trend: '+0.2', 
      icon: '🏥',
      projects: 34,
      funding: '$420M',
      growth: 12.3
    }
  ]
};