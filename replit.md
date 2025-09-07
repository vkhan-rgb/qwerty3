# Overview

QR Analytics is a full-stack web application for creating, managing, and analyzing dynamic QR codes. The platform provides users with comprehensive QR code management capabilities including creation, tracking, analytics, and administrative features. Built with a modern tech stack featuring React frontend, Express backend, and PostgreSQL database with Drizzle ORM.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built with **React** and **TypeScript**, utilizing modern React patterns and hooks. Key architectural decisions include:

- **Component-based architecture** using functional components with hooks for state management
- **Routing** handled by Wouter for lightweight client-side navigation
- **State management** through React Context API for authentication and theme management, with TanStack Query for server state
- **UI framework** based on Radix UI primitives with shadcn/ui components for consistent design
- **Styling** implemented with Tailwind CSS using CSS custom properties for theming
- **Build system** powered by Vite for fast development and optimized production builds

The frontend follows a feature-based organization with separate directories for pages, components, hooks, and utilities. Authentication is handled through JWT tokens stored in localStorage with automatic token validation.

## Backend Architecture
The server-side uses **Express.js** with **TypeScript** in an ESM configuration. Core architectural patterns include:

- **RESTful API design** with clear resource-based endpoints
- **Middleware-based request processing** for authentication, logging, and error handling
- **Service layer pattern** through the storage abstraction for database operations
- **JWT-based authentication** with bcrypt for password hashing
- **Role-based access control** supporting user and admin roles
- **Request/response logging** with performance metrics tracking

The backend implements a clean separation of concerns with dedicated modules for routing, storage, database connection, and development tooling.

## Data Storage Architecture
The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations:

- **Schema-first approach** with TypeScript types generated from database schema
- **Relational data model** with proper foreign key constraints and cascading deletes
- **Connection pooling** via Neon's serverless PostgreSQL for scalability
- **Migration system** using Drizzle Kit for schema evolution
- **Query builder pattern** providing type safety and SQL generation

The database schema supports users, QR codes, scan tracking, and activation keys with appropriate relationships and indexes for performance.

## Authentication & Authorization
Security is implemented through multiple layers:

- **JWT token-based authentication** with configurable secret keys
- **Password hashing** using bcrypt for secure credential storage
- **Role-based permissions** with middleware enforcement
- **Session management** with automatic token validation
- **Protected routes** on both frontend and backend levels

The system supports user registration, login, and administrative access controls with proper permission checking.

## Development & Build System
The project uses modern development tooling:

- **TypeScript** throughout the stack for type safety
- **Vite** for fast development builds with hot module replacement
- **ESBuild** for production server bundling
- **Path mapping** for clean imports using @ aliases
- **Environment-based configuration** for development vs production

The build system produces optimized bundles with proper asset handling and supports both development and production deployments.

# External Dependencies

## Database Services
- **Neon PostgreSQL** - Serverless PostgreSQL database with connection pooling
- **Drizzle ORM** - Type-safe database toolkit with schema management

## UI & Styling
- **Radix UI** - Headless component primitives for accessibility
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library for consistent iconography

## Development Tools
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form handling with validation
- **Zod** - Runtime type validation and schema parsing
- **Date-fns** - Date manipulation utilities

## Authentication & Security
- **bcrypt** - Password hashing library
- **jsonwebtoken** - JWT token generation and verification

## Charting & Analytics
- **Recharts** - Chart library for data visualization
- **React Day Picker** - Date picker component for analytics filtering

## Build & Development
- **Vite** - Build tool and development server
- **TypeScript** - Type checking and compilation
- **ESLint & Prettier** - Code formatting and linting (implied by modern React setup)