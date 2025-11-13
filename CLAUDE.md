# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TechBudget is a computer comparison and purchasing platform built with React, TypeScript, Vite, and shadcn/ui. The application allows users to browse computers, compare specifications, and complete purchases with installment payment options (Buy Now Pay Later).

## Development Commands

```bash
# Start development server (runs on http://[::]:8080)
npm run dev

# Build for production
npm run build

# Build for development environment
npm run build:dev

# Lint the codebase
npm run lint

# Preview production build
npm run preview

# Deploy to Cloudflare Pages (production)
npm run deploy

# Deploy to Cloudflare Pages (development)
npm run deploy:dev
```

## Tech Stack

- **Build Tool**: Vite with React SWC plugin
- **Framework**: React 18 with TypeScript
- **Routing**: React Router DOM v6
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS
- **State Management**: React Query (@tanstack/react-query)
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Sonner (toast notifications)
- **Charts**: Recharts

## Architecture

### Route Structure

Routes are defined in `src/App.tsx`:
- `/` - Index page (computer browsing and comparison)
- `/purchase` - Purchase flow with payment options
- `*` - 404 Not Found page

**Important**: All custom routes must be added ABOVE the catch-all `*` route in `src/App.tsx:22`.

### Directory Structure

```
src/
├── components/          # React components
│   ├── ui/             # shadcn/ui components (auto-generated)
│   ├── BNPLModal.tsx   # Buy Now Pay Later modal
│   ├── ComparisonView.tsx
│   ├── ComputerCard.tsx
│   ├── Hero.tsx
│   ├── NavLink.tsx
│   └── SearchFilter.tsx
├── data/               # Mock data and fixtures
│   └── mockComputers.ts
├── hooks/              # Custom React hooks
│   ├── use-mobile.tsx
│   └── use-toast.ts
├── lib/                # Utility functions
│   └── utils.ts        # cn() helper for Tailwind classes
├── pages/              # Page components
│   ├── Index.tsx       # Main browsing page
│   ├── Purchase.tsx    # Checkout flow
│   └── NotFound.tsx
├── types/              # TypeScript type definitions
│   └── computer.ts
├── App.tsx             # Root component with routing
└── main.tsx            # Entry point
```

### Key Patterns

**Path Aliases**: Use `@/` to import from `src/`. Example: `import { cn } from "@/lib/utils"`.

**Computer Type**: The core data model (`src/types/computer.ts:1`) includes:
- Basic info: id, name, brand, price, image, seller
- Specs: processor, ram, storage, display, graphics
- Optional discount field

**State Management**:
- Use React Query for server state (configured in `src/App.tsx:10`)
- Local state with useState for UI state
- Form state with React Hook Form

**Styling**:
- Use the `cn()` utility from `@/lib/utils` to merge Tailwind classes
- shadcn/ui components in `src/components/ui/` should generally not be modified directly

**Design System** (⭐ IMPORTANT):
- **Always use design system color tokens** - See `docs/DESIGN_SYSTEM.md` for complete documentation
- **DO NOT hardcode colors** - Use `bg-primary`, `text-success`, etc. instead of `bg-blue-600`
- **4-Color Trust Palette**:
  - `primary` (Trust Blue #0B5FCC) - Primary actions, links, branding
  - `success` (Forest Green #238C5E) - Approvals, positive outcomes
  - `warning` (Amber #D9820A) - Caution, discounts, ratings
  - `destructive` (Warm Red #E03B20) - Errors, denials, critical alerts
  - Plus neutral scales: `foreground`, `muted`, `border`, `secondary`
- **Color scales available**: Use `success-50`, `warning-100`, `destructive-50` for tinted backgrounds
- **Accessibility**: All colors meet WCAG 2.1 AA standards - maintain this compliance
- **Migration Reference**: See `docs/design-improvement-1.md` for detailed color migration guide

**TypeScript Configuration**:
- Strict mode is disabled (`tsconfig.app.json`)
- Unused variables/parameters are allowed
- Import aliases configured: `@/*` maps to `./src/*`

### Component Communication

The Index page (`src/pages/Index.tsx`) manages:
- Computer selection state for comparison (max 3 items)
- Filter state (search, price range, processor)
- BNPL modal visibility
- Comparison view visibility

Navigation to Purchase page passes computer data via `location.state` (see `src/pages/Purchase.tsx:16`).

### Development Notes

- This project was created with Lovable (lovable.dev) and uses the lovable-tagger plugin in development mode
- Dev server runs on port 8080 with IPv6 support (`::`）
- shadcn/ui components are installed in `src/components/ui/` and should be treated as auto-generated code
