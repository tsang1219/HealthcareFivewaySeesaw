# Healthcare Radar - Policy Impact Analyzer

## Overview

Healthcare Radar is an AI-powered policy analysis tool that evaluates the impact of healthcare changes on various stakeholders using the "Health as Other People" framework. The application allows users to input policy scenarios and receive comprehensive multi-timeframe impact assessments (immediate, 5-year, 10-year) across five main stakeholder groups: patients, providers, payers, government, and suppliers. Results are visualized using a custom SVG starburst chart where colored spokes radiate from the center, with spoke length representing impact magnitude and color representing positive/negative impact (red to green gradient for scores -10 to +10).

The application uses Claude AI (Anthropic) for scenario generation and provides pre-seeded example scenarios including Price Transparency, Medicare for All, and AI-Powered Diagnostics to help users understand the analysis framework.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (October 2025)

### Form Simplification & UX Enhancement
- **Removed** Financial Scale field (was causing confusion and redundancy)
- **Replaced** vertical Change Drivers checkboxes with horizontal toggleable pill buttons for multi-select (more compact, modern UX)
- **Added** Geographic Scope dropdown (National/Regional/State-Local/Not sure) for better scenario context
- **Created** collapsible "Generate New Analysis" section at page top (collapsed by default to maximize chart visibility)
- **Reorganized** layout from 2-column grid to vertical full-width stack with scenarios list moved to top area

### Backend Updates
- **Updated** database schema: `financial_scale` column → `scope` column in scenarios table
- **Enhanced** AI prompt to use `changeDrivers` (array) and `scope` inputs for more nuanced analysis
- **Fixed** API mutation bug: corrected argument order from (url, method) to (method, url, data)
- **Improved** error handling: Anthropic API failures now return 503 with user-friendly messages instead of exposing raw error details
  - Credit/billing errors: "AI service temporarily unavailable. Please try again later or contact support."
  - Generic errors: "AI service is currently unavailable. Please try again later."
- **Added** proper authentication headers for Anthropic API (x-api-key, anthropic-version)

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server

**UI Component System**: Shadcn UI (New York variant) built on Radix UI primitives with Tailwind CSS for styling. The design follows Material Design 3 principles optimized for data-driven healthcare applications, emphasizing clarity over decoration and professional trustworthiness.

**State Management**: TanStack Query (React Query) for server state management with custom query client configuration. No global client-side state management library is used - component state is managed locally with React hooks.

**Routing**: Wouter for lightweight client-side routing

**Data Visualization**: Custom SVG starburst chart visualization showing stakeholder impact scores with magnitude-based spoke lengths radiating from center

**Color System**: Semantic color palette with separate light/dark mode themes. Impact scores use a 7-level gradient system (major loss to major win) with distinct HSL values for each level.

**Starburst Visualization**: Custom SVG implementation with baseline positioning system:
- **Baseline Positioning**: All stakeholders have a fixed baseline position for zero impact (60% of max radius)
  - Score = 0: Stays at baseline position
  - Negative scores (-10 to 0): Move toward center (20% to 60% of max radius)
  - Positive scores (0 to +10): Move away from center (60% to 100% of max radius)
- **Line Length**: `lineLength = baselineRadius + (clampedScore/10) × (maxRadius - baselineRadius)`
  - Scores clamped to [-10, +10] range to ensure valid positioning
  - Baseline radius = 60% of max radius
- **Circle Radius**: Scales from 16px (at baseline) to 32px (at extremes) based on distance from baseline
  - Formula: `circleRadius = 16 + (distanceFromBaseline / maxDistance) × 16`
  - Guard against division by zero for small viewports
- **Icon Sizing**: Proportional to circle radius - `iconSize = circleRadius × 1.2`
  - Always visible since baseline ensures minimum distance from center
- **Label Positioning**: Dynamically offset from endpoint by `circleRadius + 15px` to maintain alignment
- **Color Gradient**: Red-to-green gradient based on score polarity using `getScoreGradientColor()` utility
- **Angular Distribution**: 5 spokes evenly distributed at 72° intervals around 360° circle

**Chart Positioning and Card Layout**: Stakeholder cards are positioned in fixed corners around the centered starburst visualization:
- **Chart Positioning**: Patients naturally appears at top (index 0, angle -90° = top position). No CSS rotation needed - text and icons remain readable
- **Container Structure**: Relative positioned container (800px min-height) with centered chart wrapper (`flex justify-center items-center`)
- **Fixed Corner Card Positioning**: Cards absolutely positioned in corners with 20px spacing from edges
  - Government: Top right (`top: 20px, right: 20px`)
  - Payers: Top left (`top: 20px, left: 20px`)
  - Providers: Bottom left (`bottom: 20px, left: 20px`)
  - Suppliers: Bottom right (`bottom: 20px, right: 20px`)
  - Patients: Bottom center (`bottom: 20px, left: 50%, transform: translateX(-50%)`)
- **Card Styling**: 300px fixed width with colored 4px left border matching impact scores, contains stakeholder name, score badge, justification text, and drill-down button
- **Implementation Note**: Cards rendered as siblings to chart wrapper, absolutely positioned within outer container for proper corner placement
- **Future Enhancement**: Current implementation optimized for desktop viewports; responsive breakpoints for tablet/mobile could include smaller card widths or stacked layout for narrow screens

This baseline-centered design accurately represents changes from neutral impact, with negative scores showing contraction toward center and positive scores showing expansion outward.

### Backend Architecture

**Runtime**: Node.js with Express.js server

**API Structure**: RESTful API with the following endpoints:
- `GET /api/scenarios` - List all scenarios
- `GET /api/scenarios/:id` - Load specific scenario
- `DELETE /api/scenarios/:id` - Delete scenario
- `POST /api/scenarios/generate` - Generate new scenario using AI

**Database Layer**: SQLite (better-sqlite3) for local storage with normalized schema. Each Replit user gets an isolated database file (`healthcare_scenarios.db`) that is pre-seeded with 5 example scenarios on first launch.

**Schema Design**: Normalized structure with separate tables for:
- `scenarios` - Core scenario metadata
- `main_impacts` - Stakeholder impact scores by timeframe
- `main_justifications` - Textual reasoning for main impacts
- `sub_impacts` - Sub-stakeholder impact scores
- `sub_justifications` - Textual reasoning for sub-impacts

**Rationale**: SQLite was chosen over a shared database to provide isolated user environments without requiring authentication. This simplifies deployment on Replit while maintaining data persistence. The normalized schema allows efficient querying and avoids JSON blob storage for structured impact data.

### AI Integration

**Provider**: Anthropic Claude API (claude-sonnet-4-20250514 model)

**Implementation**: Direct API calls without SDK wrapper in production, though @anthropic-ai/sdk is included in dependencies. Replit automatically handles API key injection without requiring environment variable configuration.

**Prompt Engineering**: Structured prompts that specify:
- Stakeholder framework ("Health as Other People")
- Impact scoring scale (-10 to +10) with detailed definitions
- Required response format (JSON with main/sub stakeholders, justifications, insights)
- Three timeframe analysis (immediate, 5-year, 10-year)

**Response Handling**: Validation and sanitization utilities to ensure AI responses match expected schema before database storage.

### Development & Build Pipeline

**Development Server**: Vite with HMR (Hot Module Replacement) running in middleware mode behind Express

**Production Build**: 
- Frontend: Vite builds React app to `dist/public`
- Backend: esbuild bundles server code to `dist/index.js` as ESM module

**Type Checking**: TypeScript with strict mode enabled across client/server/shared code

**Path Aliases**: Configured aliases for clean imports:
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`

## External Dependencies

### Third-Party Services

**Anthropic Claude API**: Primary AI service for generating policy impact scenarios. Uses Sonnet 4 model with 4000 token limit. No API key required in Replit environment.

### UI Component Libraries

**Radix UI**: Headless component primitives for accessible UI elements (dialogs, dropdowns, tooltips, etc.). Provides ARIA-compliant interactive components without imposing styling.

**Shadcn UI**: Pre-styled component collection built on Radix UI, configured with "New York" style variant and Tailwind CSS integration.

**Custom SVG Visualization**: Hand-crafted starburst chart using native SVG elements with geometric calculations for magnitude-based spoke rendering and gradient color mapping.

**Lucide React**: Icon library for UI elements (chart icons, stakeholder icons, UI controls).

### Database & Storage

**better-sqlite3**: Synchronous SQLite binding for Node.js, chosen for simplicity and performance in single-user environments. Each Replit instance maintains its own database file.

**Drizzle ORM**: Schema definition and type-safe query builder, though the codebase primarily uses raw SQL for database operations. PostgreSQL dialect configured in drizzle.config.ts but SQLite is the active database.

**Note**: The Drizzle configuration references PostgreSQL, but the application currently uses SQLite. The PostgreSQL setup appears to be for potential future migration or was part of initial scaffolding.

### Styling & Design

**Tailwind CSS**: Utility-first CSS framework with custom design tokens defined in tailwind.config.ts matching the Material Design 3 color system.

**PostCSS**: CSS processing pipeline with autoprefixer for vendor prefix management.

**Custom CSS Variables**: HSL-based color system with separate light/dark mode values for semantic tokens (primary, secondary, destructive, etc.).

### Build Tools & Development

**Vite**: Frontend build tool and dev server with React plugin and custom error overlay for Replit.

**esbuild**: Backend bundler for production builds.

**TypeScript**: Type system with path mapping and ESNext module resolution.

**Replit-specific plugins**: 
- `@replit/vite-plugin-runtime-error-modal` - Enhanced error reporting
- `@replit/vite-plugin-cartographer` - Development tooling (dev mode only)
- `@replit/vite-plugin-dev-banner` - Development banner (dev mode only)

### Form Handling & Validation

**React Hook Form**: Form state management and validation.

**@hookform/resolvers**: Integration layer for validation schemas.

**Zod**: Schema validation library (configured for Drizzle schema validation).