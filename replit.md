# Overview

True Worth Within is an AI-powered Instagram content management platform designed for personal growth and self-worth content creators. The application serves as a comprehensive content creation and management system that leverages AI agents to automate Instagram content generation, scheduling, and audience engagement. The platform focuses on creating authentic, supportive content that builds self-worth and inner confidence while maintaining a warm, encouraging brand voice.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side uses a modern React SPA built with Vite, implementing a component-based architecture with TypeScript. The UI leverages shadcn/ui components built on Radix UI primitives for accessibility and consistency. Routing is handled by Wouter for lightweight client-side navigation. State management utilizes TanStack Query for server state management and caching, with React hooks for local component state.

## Backend Architecture
The server follows a RESTful API design using Express.js with TypeScript. The application implements a three-tier architecture with clear separation between routes, business logic, and data access layers. The storage layer uses an in-memory implementation (MemStorage) that can be easily swapped for database persistence. The server includes comprehensive logging and error handling middleware.

## Database Design
The data model centers around five core entities: Users (authentication), AI Agents (content generation bots), Content Items (generated posts), Activities (system events), and Analytics (performance metrics). The schema is defined using Drizzle ORM with PostgreSQL as the target database, though the current implementation uses in-memory storage for development.

## AI Integration
OpenAI GPT integration powers content generation through dedicated service functions. The system supports multiple content types (motivational quotes, daily tips, personal stories) with configurable tone and topic parameters. AI-generated content includes optimized captions, hashtag suggestions, and image prompts specifically tailored for Instagram's format and the "True Worth Within" brand voice.

## Component Architecture
The UI is organized into logical modules: layout components (sidebar, header), page components (dashboard, content creation), UI primitives (buttons, forms, cards), and specialized components (modals, analytics charts). The design system uses CSS variables for theming with both light and dark mode support.

# External Dependencies

## Core Technologies
- **React 18** with TypeScript for frontend development
- **Express.js** for backend API server
- **Drizzle ORM** for database schema definition and migrations
- **Vite** for build tooling and development server
- **TanStack Query** for API state management and caching

## UI Framework
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling
- **Lucide React** for consistent iconography
- **Wouter** for lightweight client-side routing

## AI and External Services
- **OpenAI API** for content generation using GPT models
- **Neon Database** as the PostgreSQL provider (configured but not actively used)
- **Replit** platform integrations for development environment

## Development Tools
- **ESBuild** for server-side bundling and optimization
- **PostCSS** with Autoprefixer for CSS processing
- **TypeScript** for type safety across the entire codebase

## Utility Libraries
- **date-fns** for date manipulation and formatting
- **clsx** and **class-variance-authority** for conditional CSS classes
- **nanoid** for unique identifier generation
- **zod** for runtime schema validation