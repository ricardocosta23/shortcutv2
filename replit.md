# Shortcut - Malta Real Estate Platform

## Overview

Shortcut is a modern real estate platform focused on long-term rental properties in Malta. The application enables daily property uploads via Excel/CSV files, tracks user interactions with properties (owner contact reveals, WhatsApp clicks), and provides a comprehensive admin panel for user management and analytics. Built with React, Express, and PostgreSQL, it features a clean card-based UI with dark/light theme support and mobile-first responsive design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for lightweight client-side routing with paths for home (`/`), property details (`/property/:id`), upload (`/upload`), admin panel (`/admin`), and login (`/login`).

**State Management**: TanStack Query (React Query) for server state management with optimistic updates and cache invalidation. Local state managed with React hooks.

**UI Components**: Shadcn UI component library built on Radix UI primitives with Tailwind CSS for styling. Custom theme system supporting dark/light modes with localStorage persistence.

**Styling Approach**: Tailwind CSS with custom design tokens following a Mediterranean blue color scheme. Mobile-first responsive design using Tailwind's responsive modifiers.

**Form Handling**: React Hook Form with Zod validation for type-safe form schemas.

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful API with the following key endpoints:
- `/api/properties` - CRUD operations for properties
- `/api/properties/:id/check-owner` - Reveals owner contact and logs access
- `/api/properties/:id/whatsapp` - Tracks WhatsApp clicks
- `/api/properties/upload` - Batch upload of properties (max 20 per day)
- `/api/auth/login` - Basic authentication
- `/api/users` - Admin-only user management
- `/api/access-logs` - Access tracking and analytics

**Authentication**: Basic HTTP authentication with bcrypt password hashing. Middleware-based auth checking for protected routes with role-based access (admin/editor).

**Rate Limiting**: Express-rate-limit middleware protecting sensitive endpoints (50 check owner requests, 100 WhatsApp clicks per 15 minutes per IP).

**File Processing**: Server-side Excel/CSV parsing using XLSX library, limiting uploads to 20 properties per file.

**Session Management**: Express sessions with in-memory storage (production would use PostgreSQL session store via connect-pg-simple).

### Data Storage

**Database**: PostgreSQL via Neon serverless driver (`@neondatabase/serverless`).

**ORM**: Drizzle ORM for type-safe database queries and schema management.

**Schema Design**:
- `users` table: id, username, password (hashed), role (admin/editor)
- `properties` table: Core property data (type, bedrooms, city, price, availability), owner contact info, features (boolean flags for amenities), upload timestamp, interaction counters (ownerRevealed, whatsappClicks)
- `accessLogs` table: Tracks all user actions (login, check_owner, whatsapp_click) with username, timestamp, action type, and property_id

**Fallback Storage**: In-memory storage implementation (`MemStorage` class) for development/testing without database connection.

**Auto-deletion**: Environment variable `AUTO_DELETE_DAYS` (default 30) controls automatic cleanup of old properties.

### Key Design Patterns

**Separation of Concerns**: Clear separation between client (React), server (Express), and shared code (schemas, types).

**Type Safety**: Full TypeScript coverage with shared types between frontend and backend via `@shared` module.

**Schema Validation**: Zod schemas for runtime validation of API requests and form inputs, generated from Drizzle schemas.

**Error Handling**: Centralized error middleware on Express server with standardized error responses.

**Optimistic UI Updates**: TanStack Query handles optimistic updates and cache invalidation for better UX.

**Middleware Composition**: Layered Express middleware for logging, authentication, authorization, and rate limiting.

## External Dependencies

### Core Infrastructure
- **Neon Database**: PostgreSQL serverless database hosting
- **Replit**: Deployment platform and hosting environment

### Third-Party Libraries
- **Radix UI**: Headless UI component primitives (dialogs, dropdowns, tooltips, etc.)
- **Shadcn UI**: Pre-built component library built on Radix UI
- **TanStack Query**: Server state management and caching
- **Drizzle ORM**: Database ORM and migration management
- **XLSX**: Excel/CSV file parsing for property uploads
- **bcrypt**: Password hashing and authentication
- **Wouter**: Lightweight client-side routing

### API Integrations
- **WhatsApp API**: Deep linking to WhatsApp with pre-filled phone number (`https://api.whatsapp.com/send/?phone=356{ownerPhone}`)

### Asset Services
- **Unsplash**: Default city images via CDN URLs for properties without uploaded images

### Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across entire codebase
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with Autoprefixer

### UI Libraries
- **Lucide React**: Icon library for UI elements
- **React Icons**: Additional icons (WhatsApp logo)
- **Inter Font (Google Fonts)**: Primary typography
- **date-fns**: Date formatting and manipulation