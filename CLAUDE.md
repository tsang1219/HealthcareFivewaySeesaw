# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Healthcare Five-Way Seesaw is an AI-powered policy impact analyzer that evaluates healthcare policy changes across five key stakeholders (patients, providers, payers, government, suppliers) using the "Health as Other People" framework. The tool generates multi-timeframe impact assessments using Claude AI and visualizes them through an interactive starburst chart with sophisticated zero-sum power rebalancing.

## Development Commands

### Running the Application
```bash
npm run dev       # Start development server with HMR (localhost:5000)
npm run build     # Build for production (Vite + esbuild)
npm start         # Run production build
npm run check     # TypeScript type checking (no emit)
```

### Database Management
```bash
npm run db:push   # Push Drizzle schema changes to database
```

Note: The application uses SQLite (`healthcare_scenarios.db`) for local development despite Drizzle config specifying PostgreSQL.

## Architecture Overview

### Technology Stack
- **Frontend**: React 18 + TypeScript + Vite, Wouter routing, TanStack Query (server state), Tailwind CSS + Radix UI
- **Backend**: Express.js (ESM), better-sqlite3, Drizzle ORM (schema only)
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Build**: Vite (frontend) + esbuild (backend bundler)

### Directory Structure
- `/client/src/` - React frontend with TypeScript path alias `@/*`
- `/server/` - Express.js API routes and database storage
- `/shared/` - Shared business logic (power models, constraints, schemas) with alias `@shared/*`
- `/src/` - Backend utilities (AI integration, database setup, seeding)
- `/scripts/` - Data generation and migration tools
- `/seed-data/` - Pre-populated scenario JSON files

### Key Architectural Decisions

**Monolithic Frontend**: The entire UI lives in `/client/src/pages/home.tsx` (~2,000+ lines). This single component manages all application state, API calls, and rendering. While unconventional, it centralizes the complex interactions between scenarios, timeframes, stakeholders, power adjustments, and visualizations.

**Two-Stage Impact Analysis**: The core analytical framework uses a two-stage process:
1. **Theoretical Impact**: Pure policy effects without power dynamics
2. **Actual Impact**: Applies power formula to model real-world outcomes
   - Positive impacts: `actual = theoretical × (power / 10)`
   - Negative impacts: `actual = theoretical × (1 - power / 10)`

**Zero-Sum Power Rebalancing**: When a stakeholder's power changes, the system automatically redistributes power to/from related stakeholders using predefined transfer ratios. This models realistic political dynamics where gains by one group come at the expense of others.

**Lazy Timeframe Generation**: Scenarios initially generate only immediate impacts. Users can request 5-year and 10-year projections on-demand via separate API calls.

## Database Schema

The SQLite database has 8 core tables:

1. **scenarios** - Master table (id, name, description, changeType, confidenceLevel)
2. **main_impacts** - 5 main stakeholders × 3 timeframes (score, power, mechanismLabel)
3. **sub_impacts** - 25 sub-stakeholders (5 per main stakeholder) × 3 timeframes
4. **main_justifications** / **sub_justifications** - Text explanations for scores
5. **insights** - Key findings (type: pattern/second_order/variance/quality, significance)
6. **power_scenarios** - Alternative power distributions for "what-if" analysis
7. **power_relationships** - Zero-sum transfer rules (gainsFrom, losesTo, transferRatio)
8. **power_justifications** - Power-level specific explanations

**Key Constraints:**
- Impact scores: -10 to +10 (integer)
- Power levels: 1-10 (integer)
- Timeframes: immediate, fiveYear, tenYear
- Main stakeholders: patients, providers, payers, government, suppliers

Database operations are in `/server/storage.ts` using raw SQL (not ORM queries).

## API Endpoints

### Scenario Management
- `GET /api/scenarios` - List all scenarios with basic metadata
- `GET /api/scenarios/:id` - Load complete scenario with all impacts and justifications
- `POST /api/scenarios/generate` - Create new scenario (generates immediate timeframe only via Claude API)
- `POST /api/scenarios/:id/generate-timeframe/:timeframe` - Generate 5Y or 10Y impacts for existing scenario
- `POST /api/scenarios/:id/substakeholders/:stakeholder` - Generate sub-stakeholder analysis
- `DELETE /api/scenarios/:id` - Remove scenario and all related data

### Power Analysis
- `GET /api/power-scenarios/:id/relationships` - Load power transfer relationships

All routes are defined in `/server/routes.ts` which also contains the Claude API prompt templates.

## AI Integration

Claude API integration lives in `/src/ai.ts` and `/server/routes.ts`. Key integration points:

1. **Main Scenario Generation** (`POST /api/scenarios/generate`):
   - Single API call generates impacts, justifications, sub-stakeholder analyses, and insights
   - Only generates immediate timeframe (5Y/10Y are lazy-loaded)
   - Max tokens: 8000

2. **Timeframe Generation** (`POST /api/scenarios/:id/generate-timeframe/:timeframe`):
   - Separate calls for 5-year and 10-year projections
   - Context-aware: references existing scenario data

3. **Sub-Stakeholder Analysis** (`POST /api/scenarios/:id/substakeholders/:stakeholder`):
   - Generates 5 sub-stakeholder impacts per main stakeholder
   - Uses power formula to adjust theoretical to actual impacts

**Prompt Engineering Notes:**
- Prompts are highly structured with detailed scoring rubrics (-10 to +10 scale)
- Two-stage analysis instructions (theoretical → power-adjusted actual)
- JSON output format with Zod schema validation
- Default power levels: Patients=2, Providers=9, Payers=7, Government=6, Suppliers=5
- Retry logic: Up to 3 attempts with exponential backoff

API key must be set as `ANTHROPIC_API_KEY` environment variable.

## Power Model Framework

The power rebalancing system is the most complex business logic in the application:

### Power States (`/shared/powerModel.ts`)
Each stakeholder has 3 discrete power levels (Low, Mid, High):
- Patients: [1, 3, 7]
- Providers: [5, 7, 10]
- Payers: [6, 8, 10]
- Government: [4, 6, 9]
- Suppliers: [3, 5, 8]

### Power Dimensions (`/shared/powerProfiles.ts`)
Each stakeholder has 4 power dimensions (0-10 scale):
- **marketPower** (30% weight): Pricing leverage, commercial control
- **policyPower** (40% weight): Lobbying, regulatory influence
- **operationalPower** (20% weight): Delivery control, infrastructure
- **publicPower** (10% weight): Sympathy, legitimacy, media favor

Overall power = weighted average of these dimensions.

### Zero-Sum Rebalancing (`applyPowerRebalancing`)
When stakeholder A increases power by delta:
1. A gains power from stakeholders in `gainsFrom` array
2. A loses power to stakeholders in `losesTo` array
3. Transfer amount = `delta × transferRatio`
4. All affected stakeholders are highlighted with pulse animation

### Impact Recalculation (`/shared/powerAdjustment.ts`)
When power changes, impacts are recalculated:
```typescript
if (theoretical > 0) return theoretical × (power / 10)
if (theoretical < 0) return theoretical × (1 - power / 10)
```

This models: powerful stakeholders amplify gains and resist losses; weak stakeholders see gains diluted and losses magnified.

## Design System

Follow Material Design 3 principles with extensive customization detailed in `/design_guidelines.md`:

- **Color Palette**: Dark mode primary (deep charcoal backgrounds, professional blue accents)
- **Impact Score Colors**: 7-level semantic scale from Major Win (green) to Major Loss (red)
- **Typography**: Inter font family, 6-level type scale
- **Layout**: Two-column desktop (320px fixed sidebar + fluid main), single-column mobile
- **Components**: Radix UI primitives (shadcn/ui New York variant) with Tailwind styling
- **Animations**: Minimal, purposeful (300ms chart transitions, subtle hover states)

Key visual elements:
- **Starburst Chart**: SVG-based, spoke length = impact magnitude, color = positive/negative, dot size = power
- **Power Display Panel**: 4-dimension power breakdown (expandable, pinnable)
- **Impact Score Legend**: Color-coded reference for interpreting scores
- **Loading Modal**: Full-screen with progress bar and rotating healthcare-themed quotes

## TypeScript Configuration

Path aliases (defined in `tsconfig.json` and `vite.config.ts`):
- `@/*` → `/client/src/*` (frontend code)
- `@shared/*` → `/shared/*` (shared business logic)
- `@assets/*` → `/attached_assets/*` (images, design files)

Strict mode enabled with ESM modules (`"type": "module"` in package.json).

## Build Process

### Development (`npm run dev`)
- Server runs via `tsx` (TypeScript executor)
- Vite dev server with HMR on port 5000
- Database initialization runs asynchronously (non-blocking)

### Production Build (`npm run build`)
1. **Frontend**: `vite build` → bundles React app to `/dist/public`
2. **Backend**: `esbuild server/index.ts` → bundles to `/dist/index.js`
   - Platform: node
   - Format: ESM
   - Packages: external (not bundled)

The separate build processes allow independent optimization of client and server code.

## Code Patterns to Follow

### When Working with Power Logic
- Always use `applyPowerRebalancing()` when adjusting power levels
- Call `recalculateImpactScore()` to update impacts after power changes
- Power changes are local/frontend-only (not persisted to database)
- Use `powerStates` from `/shared/powerModel.ts` for valid power levels

### When Working with AI Prompts
- All prompts are in `/server/routes.ts` (not `/src/ai.ts`)
- Follow two-stage analysis pattern: theoretical → power-adjusted actual
- Include scoring rubrics and JSON schema in prompts
- Use `callClaude()` wrapper with retry logic
- Validate responses with Zod schemas

### When Working with Database
- Use raw SQL queries in `/server/storage.ts`
- All operations return promises (async/await pattern)
- Transactions are manual (use `db.exec("BEGIN")` / `COMMIT`)
- Database file: `healthcare_scenarios.db` in project root

### When Modifying the UI
- Primary UI logic is in `/client/src/pages/home.tsx`
- Use React Query (`useQuery`, `useMutation`) for API calls
- Color utilities are in `/src/utils.ts` (`getScoreColor()`, `getScoreLabel()`)
- Follow design system constraints from `/design_guidelines.md`

## Common Gotchas

1. **Database Mismatch**: Drizzle config specifies PostgreSQL but code uses SQLite. Do not change database driver without updating storage layer.

2. **Monolithic Component**: The HomePage component is intentionally large. Refactoring it requires understanding the complex state interdependencies between scenarios, timeframes, power adjustments, and visualizations.

3. **Power Formula Direction**: Positive impacts are amplified by power (×), negative impacts are resisted by power (1-×). This asymmetry is core to the model.

4. **Lazy Timeframe Generation**: Don't assume all timeframes exist. Check if data is loaded before rendering, and provide "Generate" buttons for missing timeframes.

5. **ESM Imports**: All imports use `.js` extensions even for `.ts` files due to ESM module resolution.

6. **API Key Required**: The application will fail silently if `ANTHROPIC_API_KEY` is not set. Check environment variables if AI generation isn't working.
