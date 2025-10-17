# Healthcare Radar - Policy Impact Analyzer

## Overview
Healthcare Radar is an AI-powered policy analysis tool designed to evaluate the multi-timeframe impact of healthcare changes on various stakeholders (patients, providers, payers, government, suppliers) using the "Health as Other People" framework. It allows users to input policy scenarios and visualize their impact through a custom SVG starburst chart, where spoke length represents impact magnitude and color indicates positive/negative impact. The application leverages Claude AI for scenario generation and includes pre-seeded example scenarios.

The form uses progressive disclosure - showing only the description field initially, then revealing advanced fields (Change Type, Change Drivers) when the user focuses on the input. A collapse button allows condensing the form back to minimal view. Change Type and Change Drivers are displayed side-by-side to save vertical space.

The page layout prioritizes scenario creation: Generate New Analysis appears first, followed by Saved Scenarios for selecting previously created analyses, then the visualization chart section.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React and TypeScript, using Vite. It employs Shadcn UI (New York variant) based on Radix UI primitives and styled with Tailwind CSS, adhering to Material Design 3 principles. State management for server data is handled by TanStack Query, while Wouter provides lightweight client-side routing. Data visualization is achieved through a custom SVG starburst chart that displays stakeholder impact scores, with magnitude-based spoke lengths and a color gradient for impact. The chart also features power-based sizing where dot size represents stakeholder political power. Stakeholder cards are strategically positioned around the central starburst for optimal readability.

### Backend Architecture
The backend is a Node.js Express.js server providing a RESTful API for scenario management (`/api/scenarios`). It uses SQLite (`better-sqlite3`) for local data storage, with each Replit user receiving an isolated, pre-seeded database. The database schema is normalized, including tables for `scenarios`, `main_impacts`, `main_justifications`, `sub_impacts`, and `sub_justifications`, with an added `power` field (1-10 scale) in impact tables to represent stakeholder influence.

### AI Integration
The application integrates with the Anthropic Claude API (claude-sonnet-4-20250514 model) for generating policy impact analyses. Prompts are carefully engineered to ensure structured responses that include stakeholder framework, impact scoring, power-weighted analysis, and three-timeframe assessments in a JSON format.

### Development & Build Pipeline
Vite is used for frontend development with HMR, while esbuild bundles the backend for production. TypeScript with strict mode ensures type safety.

## External Dependencies

### Third-Party Services
**Anthropic Claude API**: Used for AI-powered policy scenario generation.

### UI Component Libraries
**Radix UI**: Provides headless, accessible UI primitives.
**Shadcn UI**: A collection of pre-styled components built on Radix UI with Tailwind CSS.
**Lucide React**: Icon library for UI elements.
**Custom SVG Visualization**: Hand-crafted starburst chart.

### Database & Storage
**better-sqlite3**: Synchronous SQLite binding for Node.js.
**Drizzle ORM**: Used for schema definition, though raw SQL is primarily used for operations.

### Styling & Design
**Tailwind CSS**: Utility-first CSS framework for styling.
**PostCSS**: CSS processing pipeline.

### Build Tools & Development
**Vite**: Frontend build tool and development server.
**esbuild**: Backend bundler.
**TypeScript**: Type checking across the project.