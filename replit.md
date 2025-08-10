# AfroRisk Solutions - Production-Grade African Investment Analytics Platform

## Overview

AfroRisk Solutions is a production-grade investment risk management and analytics platform designed for African markets. Its core purpose is to connect investors with development projects by providing real-time risk analysis, live data feeds, and advanced analytics. The platform supports multiple user types with role-based access control, offering tools for project discovery, comprehensive risk assessment, portfolio management, live market analytics, and policy tracking. It aims to facilitate investment decisions in African development projects across sectors like renewable energy, agriculture, infrastructure, and technology, incorporating features for blended finance opportunities, currency hedging, real-time data visualization, and impact measurement, thereby addressing significant market potential in African investment.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application uses a monorepo structure separating client and server components:
- **Frontend**: React-based Single Page Application (SPA) utilizing Vite.
- **Backend**: Express.js REST API developed with TypeScript.
- **Database**: PostgreSQL, accessed via Drizzle ORM for type-safe operations.
- **Shared**: Common schema definitions and types ensuring consistency across client and server.

### Frontend Architecture
- **Framework**: React 18 with TypeScript.
- **Routing**: React Router for client-side navigation.
- **State Management**: TanStack Query for server state management.
- **UI Components**: Radix UI primitives, shadcn/ui component library, and a custom design system.
- **Styling**: Tailwind CSS, incorporating a production-grade design system with CSS variables and the Inter font.
- **Forms**: React Hook Form with Zod for validation.
- **Design System**: A unified component library featuring PageHeader, PageSection, StatsGrid, LoadingStates, and EmptyStates for consistent UI.
- **UI/UX Decisions**: Emphasizes an Apple-inspired design system with an intentional color palette, 8px grid spacing, and sophisticated typography hierarchy. Responsive design patterns ensure mobile-first compatibility.

### Backend Architecture
- **Server Framework**: Express.js with TypeScript.
- **Database Layer**: Drizzle ORM supporting PostgreSQL.
- **Storage Pattern**: Interface-based storage layer, with an in-memory implementation for development.
- **API Design**: RESTful endpoints with standardized error handling and logging.
- **Validation**: Zod schemas for request and response validation.
- **Feature Specifications**: Includes an 8-pillar scoring backend for risk assessment, an enterprise backend infrastructure with over 30 production-grade API endpoints, and a comprehensive analytics suite. Production-grade multi-disciplinary enhancements focus on algorithm optimization (e.g., B-Tree indexing, HashMap, Circular Buffer) and production UI components.

### Database Design
The schema includes core entities for:
- **Users**: Supports multi-type user roles (investors, developers, analysts).
- **Projects**: Manages investment opportunities with metadata (sector, country, funding, impact).
- **Risk Metrics**: Categorizes risk assessments (political, currency, regulatory, operational).
- **Portfolio Investments**: Tracks and manages user investment data.
- **Enhanced Schema**: Features 7 new tables for blended finance, investor profiles, analytics data, reports, network connections, market data, and alert settings, supporting full CRUD operations and advanced business logic.

### System Design Choices
- **Data Flow**: Client uses React Query; server handles operations via storage interface; shared schemas ensure type consistency; Zod validates forms.
- **Development Patterns**: Prioritizes end-to-end TypeScript type safety, reusable UI components, centralized error handling, and feature-based code organization.
- **Production Readiness**: Includes PWA implementation, WebSocket integration for real-time data, and comprehensive API documentation (OpenAPI/Swagger). Advanced research analytics platform integrates live data from IMF, World Bank, AfDB, and UN, offering AI-powered market intelligence and predictive analytics.

## External Dependencies

### Database Services
- **PostgreSQL**: Primary database.
- **Drizzle Kit**: For database migrations and schema management.
- **Neon**: Configured for serverless PostgreSQL.

### UI/UX Libraries
- **Radix UI**: Headless component primitives.
- **Tailwind CSS**: Utility-first styling.
- **Lucide React**: Icon library.
- **Inter Font**: Typography.

### Development Tools
- **Vite**: Frontend build tool and dev server.
- **TSX**: TypeScript execution for server development.
- **ESBuild**: Production bundling for server code.

### State Management
- **TanStack Query**: Server state management and caching.
- **React Hook Form**: Form state and validation.
- **Zustand**: For production store with persistence, theme management, and notifications.

### Validation & Type Safety
- **Zod**: Runtime type validation and schema definition.
- **TypeScript**: Static type checking.

### External APIs & Data Sources
- **IMF, World Bank Open Data, African Development Bank, UN Statistics Division**: For live data integration and macroeconomic analysis.

### Other Integrations
- **Replit Integration**: Development environment.
- **Express Session Management**: User session handling with PostgreSQL store.