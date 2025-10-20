# Healthcare Five-Way Seesaw - Policy Impact Analyzer

## Overview
Healthcare Five-Way Seesaw is an AI-powered policy analysis tool that evaluates the multi-timeframe impact of healthcare policy changes on five key stakeholders: patients, providers, payers, government, and suppliers. It uses the "Health as Other People" framework to analyze and visualize trade-offs. The tool generates impact assessments using AI, displays them through an interactive SVG starburst chart, and incorporates a sophisticated zero-sum power rebalancing system to model political dynamics. The project aims to provide a clear, visual understanding of complex healthcare policy implications.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
The frontend is built with React and TypeScript, leveraging Vite for development. It uses Shadcn UI (New York variant) based on Radix UI primitives and styled with Tailwind CSS, adhering to Material Design 3 principles. State management for server data is handled by TanStack Query, and Wouter provides client-side routing. Data visualization is through a custom SVG starburst chart, where spoke length indicates impact magnitude, color signifies positive/negative impact, and dot size represents stakeholder power. The UI emphasizes progressive disclosure, responsive design for mobile and desktop, and aggressive vertical space reduction on desktop to show visualizations without scrolling. A full-screen loading modal with progress bar and dynamic quotes is used for all AI operations.

### Backend
The backend is a Node.js Express.js server providing a RESTful API for scenario management. It uses `better-sqlite3` for local data storage, ensuring isolated databases for each Replit user. The database schema includes tables for scenarios, main and sub-impacts, justifications, and power relationships.

### AI Integration
The application integrates with the Anthropic Claude API (claude-sonnet-4-20250514) to generate policy impact analyses. Prompts are engineered to produce structured JSON responses covering stakeholder frameworks, impact scoring, power-weighted analysis, and three-timeframe assessments. Claude also generates scenario-specific zero-sum power relationships.

### Zero-Sum Power Rebalancing System
The application features a zero-sum power rebalancing system where each main stakeholder has discrete 3-state power levels (Low/Mid/High). Adjusting one stakeholder's power automatically rebalances others according to pre-defined or AI-generated political relationship rules, including transfer ratios. Affected stakeholders are visually highlighted with a pulse animation. A "Recalculate Justifications" feature allows regenerating AI justifications based on current power levels.

### Development & Build
Vite is used for frontend development with Hot Module Replacement (HMR), while esbuild bundles the backend. TypeScript with strict mode is used for type safety across the project.

## External Dependencies

### Third-Party Services
**Anthropic Claude API**: For AI-powered policy scenario generation and analysis.

### UI Component Libraries
**Radix UI**: Headless, accessible UI primitives.
**Shadcn UI**: Pre-styled components built on Radix UI with Tailwind CSS.
**Lucide React**: Icon library.

### Database & Storage
**better-sqlite3**: Synchronous SQLite binding for Node.js.
**Drizzle ORM**: Used for schema definition.

### Styling & Design
**Tailwind CSS**: Utility-first CSS framework.
**PostCSS**: CSS processing.

### Build Tools & Development
**Vite**: Frontend build tool and development server.
**esbuild**: Backend bundler.
**TypeScript**: Language with type checking.