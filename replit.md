# Pixel Board - Real-time Collaborative Drawing Application

## Overview

This is a real-time collaborative pixel art drawing application built with React, Express, and WebSockets. Multiple users can draw on a shared pixel canvas simultaneously, with live updates visible to all connected users. The application features a color palette, drawing tools (paint/eraser), and user management with distinct color-coded identities for each participant.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the client-side application
- **Vite** as the build tool and development server with hot module replacement
- **shadcn/ui** component library built on Radix UI primitives for consistent, accessible UI components
- **TailwindCSS** for utility-first styling with custom design tokens
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management and caching

### Backend Architecture
- **Express.js** server with TypeScript for REST API endpoints
- **WebSocket Server** using the `ws` library for real-time bidirectional communication
- **In-memory storage** for canvas state and user management (no persistent database)
- **Zod schemas** for runtime type validation of WebSocket messages and data structures

### Real-time Communication
- WebSocket connection established at `/ws` endpoint
- Message types include: pixel updates, user join/leave events, canvas state synchronization, and board clearing
- Automatic reconnection logic with 3-second retry intervals
- User management with random color assignment and unique identifiers

### Data Storage
- **Drizzle ORM** configured for PostgreSQL with schema definitions in `shared/schema.ts`
- Current implementation uses in-memory storage via `MemStorage` class
- Canvas state stored as coordinate-to-color mappings (`{x,y: color}`)
- User sessions managed in memory with automatic cleanup on disconnect

### Design Patterns
- **Shared schemas** between client and server using Zod for type safety
- **Component composition** with reusable UI primitives from shadcn/ui
- **Custom hooks** for WebSocket management and mobile detection
- **Event-driven architecture** for real-time updates and user interactions

### Project Structure
- `client/` - React frontend application
- `server/` - Express backend with WebSocket server
- `shared/` - Common schemas and types used by both client and server
- Component-based architecture with separation of concerns between UI, business logic, and data management

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend framework with JSX/TSX support
- **Express.js** - Backend web framework
- **WebSocket (ws)** - Real-time communication library
- **Vite** - Build tool and development server

### UI and Styling
- **shadcn/ui** - Component library built on Radix UI primitives
- **Radix UI** - Accessible, unstyled UI components
- **TailwindCSS** - Utility-first CSS framework
- **class-variance-authority** - Type-safe variant API for components
- **Lucide React** - Icon library

### Data Management
- **Drizzle ORM** - Type-safe SQL ORM for PostgreSQL
- **Neon Database** - Serverless PostgreSQL (configured but not actively used)
- **TanStack Query** - Server state management and caching
- **Zod** - Runtime type validation and schema definition

### Development Tools
- **TypeScript** - Static type checking
- **ESBuild** - JavaScript bundler for production builds
- **PostCSS** - CSS processing with Autoprefixer
- **Wouter** - Lightweight routing library

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal** - Development error overlay
- **@replit/vite-plugin-cartographer** - Development tooling
- **@replit/vite-plugin-dev-banner** - Development environment banner

The application is designed for deployment on Replit with automatic database provisioning and WebSocket support in both development and production environments.