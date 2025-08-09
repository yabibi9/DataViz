# AfroRisk Solutions - Production-Grade African Investment Analytics Platform

A comprehensive, real-time investment risk management and analytics platform specifically designed for African markets. Built with modern web technologies and production-ready architecture.

## 🚀 Features

### Core Capabilities
- **Real-time Risk Analysis** - Live risk metrics with WebSocket updates
- **Interactive Analytics** - Advanced filtering, time-series analysis, and country comparisons
- **Investment Marketplace** - Project discovery and portfolio management
- **Currency Hedging** - Live FX rates and hedging cost calculations
- **Export Tools** - Multi-format exports (Excel, PDF, CSV) with custom datasets
- **Role-based Access** - Investor, Developer, Analyst, and Admin roles

### Technical Features
- **Production Architecture** - Modular TypeScript components with proper separation of concerns
- **Real-time Data** - WebSocket connections for live updates with fallback to simulated data
- **Type Safety** - End-to-end TypeScript with Zod validation
- **State Management** - Zustand store with persistence and theme support
- **API Documentation** - OpenAPI/Swagger specification at `/api/docs`
- **PWA Ready** - Service worker and offline capabilities
- **Responsive Design** - Mobile-first with dark mode support

## 🛠 Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- Git for version control

### Quick Start
1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd afrorisk-solutions
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys (optional - falls back to simulated data)
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   
   The application will be available at `http://localhost:5000`

### Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run test` - Run test suite
- `npm run type-check` - TypeScript compilation check
- `npm run lint` - ESLint code quality checks

## 📊 API Documentation

Interactive API documentation is available at `/api/docs` when running the development server.

### Key Endpoints
- `GET /api/projects` - Investment projects with filtering
- `GET /api/metrics/risk` - Risk assessment data
- `GET /api/finance/fx` - FX rates with live updates
- `GET /api/news` - Market news and policy updates
- `GET /health` - System health check

### WebSocket Endpoints
- `ws://localhost:5000/ws` - Live data streaming for FX rates, risk metrics, and news

## 🏗 Architecture

### Frontend Structure
```
src/
├── components/         # Reusable UI components
│   ├── ui/            # Basic UI primitives (StatCard, DataTable, etc.)
│   ├── charts/        # Interactive chart components
│   └── layout/        # Layout components (Header, Sidebar)
├── features/          # Feature-specific components
│   ├── analytics/     # Advanced analytics views
│   ├── marketplace/   # Project marketplace
│   └── portfolio/     # Portfolio management
├── hooks/             # Custom React hooks
├── lib/              # Utilities and helpers
├── services/         # API clients and external integrations
├── store/            # Global state management (Zustand)
└── server/           # Backend API routes and WebSocket server
```

### Backend Structure
```
server/
├── routes.ts         # Main route registration
├── storage.ts        # Data layer interface
└── auth.ts          # Authentication middleware

src/server/
├── routes/          # API route handlers
├── data/            # Mock data generators
├── websocket.ts     # WebSocket server implementation
└── swagger.ts       # API documentation spec
```

## 🔌 Data Sources

### Live Data Integration
Configure these environment variables for live data (optional):

```bash
# FX Data
FX_API_URL=https://api.exchangerate-api.com/v4/latest
FX_API_KEY=your_api_key

# News Data
NEWS_API_URL=https://newsapi.org/v2
NEWS_API_KEY=your_api_key

# Maps
MAPBOX_TOKEN=your_mapbox_token
```

### Fallback Behavior
Without API keys, the system automatically falls back to **high-quality simulated data** with clear "SIMULATED" labels. This ensures the platform remains fully functional for development and demonstration.

## 📱 Progressive Web App (PWA)

The application includes PWA capabilities:
- **Offline Support** - Cached data and offline indicators
- **App Manifest** - Install as native app on mobile devices
- **Service Worker** - Background sync and push notifications

## 🧪 Testing

### Test Coverage
- **Unit Tests** - Components and utility functions (>80% coverage target)
- **API Tests** - Backend route validation
- **E2E Tests** - Critical user flows with Playwright

```bash
npm test                # Run all tests
npm run test:unit      # Unit tests only
npm run test:api       # API tests only
npm run test:e2e       # End-to-end tests
```

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables for Production
```bash
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://...
JWT_SECRET=your-production-secret
```

### Performance Targets
- **Lighthouse Performance** > 90
- **Accessibility** > 95
- **Best Practices** > 95
- **SEO** > 90

## 📈 Data Contracts

### Project Schema
```typescript
interface Project {
  id: number;
  title: string;
  sector: string;
  country: string;
  fundingRequired: string;
  stage: string;
  riskRating: string;
  expectedReturn: string;
  timeline: string;
  blendedFinance: boolean;
  impact: Record<string, string>;
  progress: number;
  status: string;
  description: string;
}
```

### Risk Metric Schema
```typescript
interface RiskMetric {
  category: string;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
  change: string;
  lastUpdated: string;
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the API documentation at `/api/docs`
- Review the troubleshooting guide in the wiki
- Open an issue on GitHub

---

**Built with ❤️ for African markets** - Empowering investment decisions through data-driven insights.