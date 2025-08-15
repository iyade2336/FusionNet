# Replit.md

## Overview

This is a full-stack digital services marketplace application built with Express.js backend, React frontend, and PostgreSQL database. The platform allows users to browse and purchase digital services (gaming, streaming, software, education) while providing administrators with tools to manage services, orders, and users. The application integrates with Moogold API for external service fulfillment and includes Replit authentication for user management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: TailwindCSS with shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state and caching
- **Build Tool**: Vite for development and production builds
- **UI Components**: Radix UI primitives with custom styling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect and session management
- **Session Storage**: PostgreSQL sessions using connect-pg-simple
- **API Design**: RESTful API with structured error handling

### Database Schema
- **Primary Database**: PostgreSQL (Neon serverless)
- **Key Tables**: 
  - `users` - User profiles with roles and balance tracking
  - `services` - Digital service catalog with pricing and metadata
  - `orders` - Order management with status tracking
  - `notifications` - User notification system
  - `balance_transactions` - Financial transaction history
  - `sessions` - Authentication session storage
- **Relationships**: Foreign key constraints linking users to orders, services, and transactions

### Authentication & Authorization
- **Provider**: Replit Auth with OIDC integration
- **Session Management**: Server-side sessions stored in PostgreSQL
- **Role-Based Access**: User and admin role separation
- **Protected Routes**: Middleware-based route protection

### Service Integration
- **Moogold API**: External service fulfillment integration
- **Configuration**: Environment-based API credentials and endpoints
- **Error Handling**: Structured error responses with user feedback

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit Auth service with OpenID Connect
- **External API**: Moogold API for digital service fulfillment
- **Session Storage**: PostgreSQL-based session management

### Development Tools
- **Build**: Vite for frontend bundling and development server
- **Database Migration**: Drizzle Kit for schema management
- **Type Safety**: TypeScript across frontend, backend, and shared schemas
- **Styling**: PostCSS with TailwindCSS for responsive design

### Third-Party Libraries
- **UI Components**: Radix UI primitives for accessible components
- **Form Handling**: React Hook Form with Zod validation
- **HTTP Client**: Axios for API communication
- **Date Handling**: date-fns for date manipulation
- **Icons**: Lucide React for consistent iconography