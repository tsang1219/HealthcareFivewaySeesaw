# Healthcare Radar - Design Guidelines

## Design Approach

**Selected Approach:** Design System - Material Design 3 (Data-Driven Variant)

**Rationale:** This is a professional healthcare policy analysis tool requiring clear data visualization, information density, and trustworthy presentation. Material Design 3 provides excellent patterns for data-heavy applications with strong visual hierarchy and accessible color systems.

**Key Design Principles:**
1. **Clarity Over Decoration** - Every visual element serves the data
2. **Trust Through Professionalism** - Healthcare requires credible, serious design
3. **Guided Exploration** - Complex data made approachable through progressive disclosure
4. **Consistent Mental Models** - Predictable patterns reduce cognitive load

---

## Core Design Elements

### A. Color Palette

**Primary Colors (Dark Mode):**
- Background Base: `222 14% 12%` (deep charcoal)
- Surface: `222 14% 16%` (elevated cards)
- Surface Elevated: `222 14% 20%` (modals, dropdowns)

**Primary Colors (Light Mode):**
- Background Base: `220 20% 98%` (soft white)
- Surface: `0 0% 100%` (pure white cards)
- Surface Elevated: `220 20% 96%` (subtle depth)

**Brand/Accent:**
- Primary: `217 91% 60%` (professional blue - trustworthy, medical)
- Primary Hover: `217 91% 55%`

**Impact Score Colors (Semantic):**
- Major Win (+7 to +10): `142 71% 45%` (green)
- Win (+4 to +6): `142 69% 58%`
- Small Win (+1 to +3): `142 64% 72%`
- Neutral (-3 to 0): `215 16% 47%` (gray)
- Small Loss (-4 to -6): `0 84% 80%` (light red)
- Loss (-7 to -9): `0 72% 63%`
- Major Loss (-10 to -10): `0 84% 50%` (red)

**Text Colors (Dark Mode):**
- Primary Text: `0 0% 95%`
- Secondary Text: `0 0% 70%`
- Tertiary Text: `0 0% 50%`

### B. Typography

**Font Families:**
- Primary: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- Monospace (for data): `"JetBrains Mono", "Fira Code", monospace`

**Type Scale:**
- Hero Title: `text-4xl font-bold` (36px) - App title
- Section Title: `text-2xl font-semibold` (24px) - Scenario names
- Subsection: `text-xl font-medium` (20px) - Timeframe labels
- Body Large: `text-base font-normal` (16px) - Justifications
- Body: `text-sm font-normal` (14px) - Form labels, metadata
- Caption: `text-xs font-normal` (12px) - Confidence levels, timestamps

### C. Layout System

**Spacing Primitives:** Use Tailwind units `2, 3, 4, 6, 8, 12, 16` for consistent rhythm
- Micro spacing (within components): `gap-2`, `p-3`
- Component spacing: `gap-4`, `p-4`
- Section spacing: `gap-6`, `p-6`, `space-y-8`
- Page margins: `p-6 md:p-8`, `max-w-7xl mx-auto`

**Grid System:**
- Main Layout: Two-column responsive (`md:grid-cols-[320px_1fr]`)
- Left Sidebar: 320px fixed (scenario list + form)
- Right Content: Fluid (visualization + details)
- Mobile: Single column stack

### D. Component Library

**Navigation/Structure:**
- **Top Bar:** Fixed header with app title, confidence badge, dark mode toggle
- **Left Sidebar:** Scrollable panel with scenario list and generation form
- **Main Canvas:** Radar chart + timeframe selector + stakeholder details

**Form Elements (Dark Mode Consistent):**
- Input Fields: Dark backgrounds (`bg-gray-800`), light borders (`border-gray-600`), white text
- Select Dropdowns: Matching dark styling with subtle hover states
- Checkboxes: Custom styled with blue accent when checked
- Buttons: Solid blue primary, outline secondary, red destructive
- Validation: Inline error messages with red text and icon

**Data Display:**
- **Scenario Cards:** Compact list items with title, description snippet, delete button
- **Radar Chart:** 600px desktop, 400px mobile, colored segments by impact score
- **Impact Badges:** Pill-shaped with score color, showing number and label
- **Justification Cards:** White/dark cards with stakeholder icon, score badge, and text
- **Insight Cards:** Color-coded by type (pattern=blue, second_order=purple, variance=orange, quality=gray)

**Interactive Elements:**
- **Timeframe Toggle:** Three-button segmented control (Immediate / 5Y / 10Y)
- **Stakeholder View Tabs:** Icon-based tabs for main + 5 sub-stakeholder views
- **Loading State:** Full-screen overlay with pulsing loader, rotating quote, progress bar
- **Empty States:** Centered illustration + message for no scenarios

### E. Animations

**Minimal, Purposeful Motion:**
- Chart transitions: 300ms ease when switching timeframes
- Card hover: Subtle lift with `shadow-lg` transition
- Button states: 150ms color/shadow transitions
- Loading spinner: Smooth rotation
- **No** scroll-triggered animations, parallax, or decorative motion

---

## Design Output Specifications

### Layout Structure

**Desktop Layout (≥768px):**
```
┌─────────────────────────────────────────────────────┐
│ [Top Bar: App Title | Confidence Badge | Theme]     │
├──────────┬──────────────────────────────────────────┤
│ SIDEBAR  │ MAIN CONTENT                             │
│          │                                           │
│ [Create] │ ┌─────────────────────────────────────┐  │
│ Form     │ │   Radar Chart (600x600)             │  │
│          │ │   [Immediate | 5Y | 10Y] Toggle     │  │
│ -------- │ └─────────────────────────────────────┘  │
│          │                                           │
│ [List]   │ [Main | Patients | Providers | etc.]     │
│ Scenario │                                           │
│ Cards    │ ┌─────────────────────────────────────┐  │
│ (scroll) │ │ Impact Details Grid                 │  │
│          │ │ [5 stakeholder cards with scores]   │  │
│          │ └─────────────────────────────────────┘  │
│          │                                           │
│          │ ┌─────────────────────────────────────┐  │
│          │ │ Justifications                      │  │
│          │ │ [Expandable text for each]          │  │
│          │ └─────────────────────────────────────┘  │
│          │                                           │
│          │ [Insights Section - 3-5 cards]           │
└──────────┴──────────────────────────────────────────┘
```

**Mobile Layout (<768px):**
- Single column stack
- Collapsible sidebar (drawer pattern)
- Chart scales to `min(100vw - 40px, 400px)`
- Tabs become horizontal scrollable

### Component Details

**Scenario Generation Form:**
- Change Type: Radio buttons with icons (Policy/Technology/Business/Market)
- Description: Textarea, 50-500 chars, character counter
- Drivers: Checkbox group, multi-select
- Financial Scale: Dropdown select
- Generate Button: Full-width, blue, disabled state during loading
- Validation: Inline red error messages below each field

**Radar Chart Visualization:**
- 5-axis pentagon for main stakeholders
- Color-coded segments matching impact scores
- Gridlines at -10, -5, 0, +5, +10
- Axis labels with stakeholder icons
- Responsive sizing (600px → 400px)

**Impact Detail Cards:**
- Grid layout: 2 columns on tablet, 1 on mobile
- Each card: Stakeholder icon + name, large score badge, short justification
- Hover state: Subtle elevation and glow
- Color-coded left border matching score

**Stakeholder Tabs:**
- Icon + label for each (Users/Stethoscope/CreditCard/Landmark/Pill)
- Active state: Blue underline, bold text
- Inactive: Gray, normal weight
- Mobile: Horizontal scroll with snap

**Loading Overlay:**
- Full-screen dark backdrop (80% opacity)
- Centered card with:
  - Spinning loader icon
  - Rotating witty quote (healthcare-themed)
  - Progress bar (0-100%, animated)

**Insights Section:**
- 4 distinct card types with color-coded icons:
  - Pattern (blue, TrendingUp icon)
  - Second Order (purple, Zap icon)
  - Variance (orange, AlertCircle icon)
  - Quality (gray, Info icon)
- Significance indicator (high/medium/low) as badge

---

## Accessibility & Responsiveness

- **Dark Mode:** Full implementation across all components, persisted to localStorage
- **WCAG AA Compliance:** 4.5:1 contrast minimum for all text
- **Keyboard Navigation:** Full tab-through support, focus indicators
- **Screen Readers:** Semantic HTML, ARIA labels for charts and icons
- **Breakpoints:** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`

---

## Visual Tone

**Professional & Trustworthy:** Medical-grade blue palette, clean typography, generous whitespace conveys expertise and reliability. This is a serious analytical tool, not a consumer app.

**Data-First:** Charts and scores dominate the visual hierarchy. Color coding guides interpretation. No decorative elements that compete with information.

**Approachable Complexity:** Progressive disclosure (main → sub-stakeholders), clear labeling, and helpful loading quotes make dense healthcare policy analysis feel manageable.