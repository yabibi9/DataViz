// OpenAPI specification for AfroRisk API
export const openAPISpec = {
  openapi: '3.0.0',
  info: {
    title: 'AfroRisk Solutions API',
    version: '1.0.0',
    description: 'Production-grade API for African investment risk management and analytics platform',
    contact: {
      name: 'AfroRisk Solutions',
      url: 'https://afrorisk.solutions'
    }
  },
  servers: [
    {
      url: '/api',
      description: 'Development server'
    }
  ],
  components: {
    schemas: {
      Project: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          title: { type: 'string' },
          sector: { type: 'string' },
          country: { type: 'string' },
          fundingRequired: { type: 'string' },
          stage: { type: 'string' },
          riskRating: { type: 'string' },
          expectedReturn: { type: 'string' },
          timeline: { type: 'string' },
          blendedFinance: { type: 'boolean' },
          impact: { type: 'object', additionalProperties: { type: 'string' } },
          progress: { type: 'number' },
          icon: { type: 'string' },
          status: { type: 'string' },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      RiskMetric: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          score: { type: 'number' },
          trend: { type: 'string', enum: ['improving', 'stable', 'declining'] },
          change: { type: 'string' },
          lastUpdated: { type: 'string', format: 'date-time' }
        }
      },
      FXRate: {
        type: 'object',
        properties: {
          pair: { type: 'string' },
          rate: { type: 'number' },
          bid: { type: 'number' },
          ask: { type: 'number' },
          change: { type: 'number' },
          changePercent: { type: 'number' },
          timestamp: { type: 'string', format: 'date-time' },
          provider: { type: 'string' }
        }
      },
      NewsItem: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string' },
          content: { type: 'string' },
          country: { type: 'string' },
          sector: { type: 'string' },
          source: { type: 'string' },
          publishedAt: { type: 'string', format: 'date-time' },
          impact: { type: 'string', enum: ['high', 'medium', 'low'] },
          tags: { type: 'array', items: { type: 'string' } }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
          details: { type: 'object' }
        }
      }
    },
    responses: {
      NotFound: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' }
          }
        }
      },
      BadRequest: {
        description: 'Bad request',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' }
          }
        }
      },
      InternalError: {
        description: 'Internal server error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' }
          }
        }
      }
    }
  },
  paths: {
    '/projects': {
      get: {
        summary: 'Get all projects',
        tags: ['Projects'],
        parameters: [
          {
            name: 'country',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by country'
          },
          {
            name: 'sector',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by sector'
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'number', minimum: 1, maximum: 100, default: 50 },
            description: 'Number of projects to return'
          },
          {
            name: 'offset',
            in: 'query',
            schema: { type: 'number', minimum: 0, default: 0 },
            description: 'Number of projects to skip'
          }
        ],
        responses: {
          '200': {
            description: 'List of projects',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Project' }
                    },
                    total: { type: 'number' },
                    limit: { type: 'number' },
                    offset: { type: 'number' }
                  }
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/InternalError' }
        }
      }
    },
    '/projects/{id}': {
      get: {
        summary: 'Get project by ID',
        tags: ['Projects'],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'number' }
          }
        ],
        responses: {
          '200': {
            description: 'Project details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Project' }
              }
            }
          },
          '404': { $ref: '#/components/responses/NotFound' },
          '500': { $ref: '#/components/responses/InternalError' }
        }
      }
    },
    '/metrics/risk': {
      get: {
        summary: 'Get risk metrics',
        tags: ['Risk Metrics'],
        parameters: [
          {
            name: 'country',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by country'
          }
        ],
        responses: {
          '200': {
            description: 'Risk metrics by category',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  additionalProperties: { $ref: '#/components/schemas/RiskMetric' }
                }
              }
            }
          },
          '500': { $ref: '#/components/responses/InternalError' }
        }
      }
    },
    '/finance/fx': {
      get: {
        summary: 'Get FX rates',
        tags: ['Finance'],
        parameters: [
          {
            name: 'pairs',
            in: 'query',
            schema: { type: 'string' },
            description: 'Comma-separated list of currency pairs (e.g., USDNGN,EURGHS)',
            example: 'USDNGN,EURGHS,USDKES'
          }
        ],
        responses: {
          '200': {
            description: 'Current FX rates',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/FXRate' }
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/InternalError' }
        }
      }
    },
    '/news': {
      get: {
        summary: 'Get news articles',
        tags: ['News'],
        parameters: [
          {
            name: 'country',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by country'
          },
          {
            name: 'sector',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by sector'
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'number', minimum: 1, maximum: 50, default: 20 },
            description: 'Number of articles to return'
          },
          {
            name: 'offset',
            in: 'query',
            schema: { type: 'number', minimum: 0, default: 0 },
            description: 'Number of articles to skip'
          }
        ],
        responses: {
          '200': {
            description: 'List of news articles',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/NewsItem' }
                    },
                    total: { type: 'number' },
                    limit: { type: 'number' },
                    offset: { type: 'number' }
                  }
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/InternalError' }
        }
      }
    },
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['System'],
        responses: {
          '200': {
            description: 'System health status',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string' },
                    timestamp: { type: 'string', format: 'date-time' },
                    uptime: { type: 'number' },
                    version: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  tags: [
    {
      name: 'Projects',
      description: 'Investment project management'
    },
    {
      name: 'Risk Metrics',
      description: 'Risk assessment and monitoring'
    },
    {
      name: 'Finance',
      description: 'Financial data and FX rates'
    },
    {
      name: 'News',
      description: 'News and market updates'
    },
    {
      name: 'System',
      description: 'System health and monitoring'
    }
  ]
};