# Healthcare Five-Way Seesaw - Policy Impact Analyzer

## Overview
Healthcare Five-Way Seesaw is an AI-powered policy analysis tool designed to evaluate the multi-timeframe impact of healthcare changes on various stakeholders (patients, providers, payers, government, suppliers) using the "Health as Other People" framework. Created by Andrew Tsang, the branding emphasizes "weighing the trade-offs on the seesaw" to highlight the balancing act between stakeholder interests. Users input policy scenarios and visualize their impact through a custom SVG starburst chart, where spoke length represents impact magnitude and color indicates positive/negative impact. The application leverages Claude AI for scenario generation and includes pre-seeded example scenarios.

The form uses progressive disclosure with a responsive input/button split: 60/40 on mobile, 80/15 on desktop (Generate button narrowed from 20%). Advanced fields (Change Drivers - optional) appear when the user focuses on the input. A collapse button positioned next to the Generate button allows condensing the form back to minimal view. The "Show examples" link has been repositioned below the input/button row, appearing next to the character counter. Change Type dropdown was removed to streamline the form - the AI now analyzes scenarios based solely on description and optional change drivers.

The page layout prioritizes scenario creation: Generate New Analysis appears first, followed by a combined Saved Scenarios and Time Horizon selector (60/40 split on same line for mobile, flexible spacing on desktop for better horizontal space usage), then the visualization chart section. The scenario description appears with a subtle background (bg-muted/30) without borders for a cleaner appearance. The trash/delete button was removed from the saved scenarios dropdown to prevent UI bleeding on mobile. A footer section with "Contact Me" heading and links to LinkedIn and Substack appears at the bottom of the page on both mobile and desktop.

**Desktop Layout Refinements (October 2025)**: The desktop view (≥768px) prioritizes vertical space efficiency and visual polish:
- **Card backgrounds**: Generate New Analysis and Saved Scenarios sections have card backgrounds (bg-card, border-card-border) for better visual structure and alignment; Chart section remains borderless
- **Aggressive vertical space reduction**: Page padding reduced to py-4, title margin mb-4, section gaps gap-2, visualization margin mb-3 - designed so full desktop viewport shows visualization without scrolling
- **Condensed visualization**: Rectangular SVG (900x600, 3:2 ratio) with container height reduced to min-h-[360px] (from 700px), stakeholder cards positioned 10px from SVG edges (from 30px), maxRadius 250px fills much more space
- **Text-based impact scores**: Numeric scores (+8, -5, etc.) replaced with descriptive labels ("big win", "win", "minor win", "neutral", "minor loss", "loss", "big loss")
- **Improved color gradients**: Lighter gray for neutral (#9CA3AF), balanced red range (faint #FEE2E2 → medium #F87171 → clear #EF4444), vibrant green range (faint #D1FAE5 → medium #34D399 → vibrant #10B981)
- **Visual polish**: SVG drop shadows on icons (feDropShadow dy="2" stdDeviation="3") and spokes (dy="1" stdDeviation="2") for depth and sophistication
- **Loading modal**: Full-screen modal dialog with snarky loading quotes and progress bar appears during scenario generation and sub-category loading, replacing inline loading states
- **Hidden power values**: Power bar and numeric power display (P7, P9, etc.) removed from stakeholder cards; power still affects dot size in visualization
- **Vertical Key Insights**: Headers appear above content (not side-by-side) on all viewports for cleaner readability
- **Optimized horizontal space**: Saved Scenarios uses flex-1 to expand, Time Horizon uses flex-none for compact layout

**Mobile Optimization (October 2025)**: The application uses Tailwind CSS responsive utilities (md: prefix for ≥768px breakpoints) for immediate mobile layout application without JavaScript delays. Key optimizations include:
- **Aggressive space reduction**: 4px section gaps (gap-1) vs 8px desktop (gap-2), 12px page padding (p-3) vs 32px desktop (px-8 py-6)
- **Card design**: Control sections (Generate, Saved Scenarios) have subtle card backgrounds on both mobile and desktop
- **Typography**: text-2xl title vs text-4xl desktop, text-xs labels vs text-sm desktop
- **Form controls**: 60/40 input/button split (w-[60%]/w-[40%]), horizontal scrollable Change Drivers chips (overflow-x-auto)
- **Saved Scenarios + Time Horizon**: Combined on single line with 65/35 width split on mobile
- **Visualization**: Rectangular SVG - 360x450px mobile (w-[360px] h-[450px]) vs 900x600px desktop, 480px min-height mobile vs 360px desktop; maxRadius increased to 250px (buffer reduced from 150px to 50px) to fill more space
- **Stakeholder card positioning**: Enhanced spacing to prevent overlap when justifications expand: topPos=4px (top row), bottomPos=160px (bottom row), centerBottom=-30px (Patients card raised for clearance above buttons); 150px wide (170px for Patients) on mobile
- **Per-card expansion with upward growth**: Individual "Show Details"/"Hide Details" buttons beneath power bar allow selective justification expansion (mobile only); top-row cards (Payers, Government) expand upward by rendering justification above header; bottom/center cards expand downward normally; justification text includes py-1 padding for readability
- **Bottom buffer zone**: h-40 (160px) on mobile vs h-24 (96px) desktop to accommodate expanded cards and control buttons
- **Key Insights**: Vertical stack layout on all viewports (flex-col) with text-[10px] labels on mobile vs text-xs/sm on desktop
- **Confidence badge**: "Conf:" on mobile vs "Confidence:" on desktop using show/hide spans

The starburst features smooth 0.5-second CSS transitions when switching scenarios. Improved color gradient: faint/light reds for minor losses (#FEE2E2 → #FCA5A5), medium red for loss (#F87171), clear red for big loss (#EF4444 → #DC2626); lighter gray for neutral (#9CA3AF); faint light greens for minor wins (#D1FAE5 → #A7F3D0), medium green for win (#34D399), vibrant green for big win (#10B981). Visual depth added via SVG drop shadows on icons and spokes. All 25 sub-stakeholders have dedicated icons (Hospital, Stethoscope, Pill, Scale, Tablets, etc.). A Legend button (bottom-right, below stakeholder cards) opens a dialog explaining dot size (stakeholder power), color gradients (impact direction), and spoke length (impact magnitude).

**Zero-Sum Power Rebalancing System (October 2025)**: The application now features sophisticated zero-sum power dynamics where adjusting one stakeholder's power automatically rebalances others according to political relationship rules:

- **Discrete 3-state power cycling**: Each main stakeholder has three fixed power levels (Low/Mid/High) defined in shared/powerModel.ts POWER_STEPS - e.g., Patients: [1,3,7], Providers: [5,7,10], Payers: [6,8,10], Government: [4,7,10], Suppliers: [4,6,9]. Users cycle through states with +/- buttons instead of continuous adjustment.

- **Zero-sum rebalancing logic**: When a stakeholder's power increases, specific other stakeholders automatically lose power per relationship rules; when power decreases, others gain. The applyPowerRebalancing function in shared/powerModel.ts implements transfer ratios and relationship mappings (gainsFrom/losesTo arrays) to ensure realistic political dynamics.

- **Pre-seeded power scenarios**: Ten fully-generated healthcare policy scenarios (Status Quo, Hospital Monopoly, Patient Uprising, Payer Dominance, Government Takeover, Pharma Unchecked, Tech Disruption, Employer Coalition, Regulatory Collapse, Democratic Balance) are stored in the database with complete power relationship rules in three new tables: power_scenarios, power_relationships, power_justifications. Scripts/generatePowerScenarios.ts generates these via Claude API, scripts/seedPowerScenarios.ts loads them into SQLite.

- **Visual feedback for auto-adjustments**: Stakeholder cards that are automatically rebalanced (not the one manually adjusted) display a 1.5-second purple pulse animation (animate-pulse with ring-2 ring-purple-400) to show which stakeholders were affected by the zero-sum transfer. The affectedStakeholders state tracks which cards to highlight.

- **Recalculate Justifications**: Purple "Recalculate Justifications" button (with Sparkles icon) next to "Reset to Defaults" calls Claude API endpoint /api/scenarios/:id/recalculate-justifications to regenerate all stakeholder justifications based on current power levels. Shows full-screen loading modal with snarky quotes during API call.

- **Unified loading UX**: All Claude API operations (Generate New Analysis, Recalculate Justifications, View Subcategories drill-down) use consistent full-screen modal with progress bar and rotating snarky quotes, replacing previous inline loaders.

- **Error handling and fallback**: Power rebalancing is wrapped in try-catch with graceful degradation - if rebalancing fails, system falls back to simple power scaling and shows error toast. User-generated scenarios (without power_scenario_id) automatically use simple scaling logic instead of zero-sum transfers.

- **Scenario switching behavior**: When users switch scenarios, power levels automatically reset to that scenario's defaultPower values (useEffect on currentScenario dependency). "Reset to Defaults" button (renamed from "Reset Power") manually restores power to scenario defaults without switching scenarios.

- **Database schema extensions**: scenarios table now includes power_scenario_id foreign key, theoretical_impacts JSON (pre-power baseline), and default_power JSON (AI's initial assumptions). Power relationships are loaded on-demand via /api/power-scenarios/:id/relationships endpoint when switching to pre-seeded scenarios.

- **Sub-stakeholder support**: Power adjustment extends to all 25 sub-stakeholders in drill-down views using continuous adjustment (legacy behavior), not discrete states. Main stakeholder zero-sum rules don't cascade to sub-levels to maintain simplicity.

- **Smooth animations**: Power bar fills, SVG dots, spokes, and affected stakeholder highlights all animate with 500ms CSS transitions for polished user experience.

- **Backward compatibility**: Existing scenarios without theoretical_impacts/default_power fall back gracefully using current impact values as baseline, ensuring no data loss during migration.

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