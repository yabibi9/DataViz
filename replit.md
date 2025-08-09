# AfroRisk Solutions - Investment Risk Management Platform

## Overview

AfroRisk Solutions is a comprehensive investment risk management platform focused on African markets. The platform connects investors with development projects through risk analysis and impact tracking. It serves three primary user types: investors, project developers, and analysts, providing tools for project discovery, risk assessment, portfolio management, and market analytics.

The application is designed to facilitate investment decisions in African development projects across sectors including renewable energy, agriculture, infrastructure, and technology, with features for blended finance opportunities and impact measurement.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a monorepo structure with a clear separation between client and server components:
- **Frontend**: React-based SPA using Vite for development and build tooling
- **Backend**: Express.js REST API with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Shared**: Common schema definitions and types shared between client and server

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom design system variables
- **Forms**: React Hook Form with Zod validation integration

### Backend Architecture  
- **Server Framework**: Express.js with TypeScript
- **Database Layer**: Drizzle ORM with PostgreSQL dialect
- **Storage Pattern**: Interface-based storage layer with in-memory implementation for development
- **API Design**: RESTful endpoints with consistent error handling and logging middleware
- **Validation**: Zod schemas for request/response validation

### Database Design
The schema includes core entities for:
- **Users**: Multi-type user system (investors, developers, analysts)
- **Projects**: Investment opportunities with rich metadata (sector, country, funding requirements, impact metrics)
- **Risk Metrics**: Categorized risk assessments (political, currency, regulatory, operational)
- **Portfolio Investments**: User investment tracking and management

### Data Flow Architecture
- Client components use React Query for API state management
- Server routes handle CRUD operations through storage interface
- Shared schema ensures type consistency across the stack
- Form validation uses Zod schemas derived from database models

### Development Patterns
- **Type Safety**: End-to-end TypeScript with shared schemas
- **Component Architecture**: Reusable UI components with consistent props interfaces
- **Error Handling**: Centralized error boundaries and API error responses
- **Code Organization**: Feature-based file structure with clear separation of concerns

## External Dependencies

### Database Services
- **PostgreSQL**: Primary database (configured for Neon serverless)
- **Drizzle Kit**: Database migrations and schema management

### UI/UX Libraries  
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography
- **Inter Font**: Typography via Google Fonts

### Development Tools
- **Vite**: Frontend build tool and development server
- **TSX**: TypeScript execution for server development
- **ESBuild**: Production bundling for server code

### State Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state and validation management

### Validation & Type Safety
- **Zod**: Runtime type validation and schema definition
- **TypeScript**: Static type checking across the application

### Development & Deployment
- **Replit Integration**: Development environment with runtime error handling
- **Express Session Management**: User session handling with PostgreSQL store