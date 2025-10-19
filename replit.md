# Healthcare Five-Way Seesaw v2 - Policy Impact Analyzer

## Overview
Healthcare Five-Way Seesaw v2 is an AI-powered policy analysis tool designed to evaluate the multi-timeframe impact of healthcare changes on various stakeholders (patients, providers, payers, government, suppliers) using the "Health as Other People" framework. The branding emphasizes "weighing the tradeoffs on the seesaw" to highlight the balancing act between stakeholder interests. Users input policy scenarios and visualize their impact through a custom SVG starburst chart, where spoke length represents impact magnitude and color indicates positive/negative impact. The application leverages Claude AI for scenario generation and includes pre-seeded example scenarios.

The form uses progressive disclosure with a responsive input/button split: 60/40 on mobile, 80/15 on desktop (Generate button narrowed from 20%). Advanced fields (Change Type and Change Drivers) appear when the user focuses on the input. A collapse button allows condensing the form back to minimal view. The "Show examples" link has been repositioned below the input/button row, appearing next to the character counter.

The page layout prioritizes scenario creation: Generate New Analysis appears first, followed by a combined Saved Scenarios and Time Horizon selector (65/35 split on same line for mobile, flexible spacing on desktop for better horizontal space usage), then the visualization chart section. The scenario description appears with a subtle background (bg-muted/30) without borders for a cleaner appearance.

**Desktop Layout Refinements (October 2025)**: The desktop view (≥768px) uses a borderless, clean design to reduce visual clutter and save vertical space:
- **Borderless sections**: All card backgrounds and borders removed from Generate New Analysis, Saved Scenarios, and Chart sections on desktop
- **Reduced vertical spacing**: Tightened gaps between sections (gap-2 vs gap-4), reduced padding and margins throughout
- **No dividers**: Removed horizontal divider between scenario description and visualization
- **Text-based impact scores**: Numeric scores (+8, -5, etc.) replaced with descriptive labels ("big win", "win", "minor win", "neutral", "minor loss", "loss", "big loss") while maintaining color gradients
- **Hidden power values**: Power bar and numeric power display (P7, P9, etc.) removed from stakeholder cards; power still affects dot size in visualization
- **Vertical Key Insights**: Headers appear above content (not side-by-side) on all viewports for cleaner readability
- **Optimized horizontal space**: Saved Scenarios uses flex-1 to expand, Time Horizon uses flex-none for compact layout

**Mobile Optimization (October 2025)**: The application uses Tailwind CSS responsive utilities (md: prefix for ≥768px breakpoints) for immediate mobile layout application without JavaScript delays. Key optimizations include:
- **Aggressive space reduction**: 4px section gaps (gap-1) vs 8px desktop (gap-2), 12px page padding (p-3) vs 32px desktop (px-8 py-6)
- **Borderless design**: All card backgrounds/borders removed on both mobile and desktop
- **Typography**: text-2xl title vs text-4xl desktop, text-xs labels vs text-sm desktop
- **Form controls**: 60/40 input/button split (w-[60%]/w-[40%]), horizontal scrollable Change Drivers chips (overflow-x-auto)
- **Saved Scenarios + Time Horizon**: Combined on single line with 65/35 width split on mobile
- **Visualization**: 280x280px SVG (w-[280px] h-[280px]) vs 700x700px desktop, 450px min-height vs 700px
- **Stakeholder cards**: 150px wide (170px for Patients) on mobile using JavaScript positioning, text-based impact labels on all viewports
- **Key Insights**: Vertical stack layout on all viewports (flex-col) with text-[10px] labels on mobile vs text-xs/sm on desktop
- **Confidence badge**: "Conf:" on mobile vs "Confidence:" on desktop using show/hide spans

The starburst features smooth 0.5-second CSS transitions when switching scenarios. Color gradient: red (#DC2626) negative, gray (#6B7280) neutral, dark green (#047857) positive. All 25 sub-stakeholders have dedicated icons (Hospital, Stethoscope, Pill, Scale, Tablets, etc.). A Legend button (bottom-right, below stakeholder cards) opens a dialog explaining dot size (stakeholder power), color gradients (impact direction), and spoke length (impact magnitude).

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