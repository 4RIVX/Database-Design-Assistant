# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: Google Gemini via Replit AI Integrations (`@workspace/integrations-gemini-ai`)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Applications

### Database Design Assistant (`artifacts/db-design-assistant`)

A React + Vite web app at `/` (preview path). Allows users to describe database requirements in plain English and generates a structured relational database schema using Google Gemini AI.

**Features:**
- Home/landing page with stats
- Workspace: enter requirements, generate schema (tables, relationships, SQL), save designs
- Saved Designs: list, view, delete saved schemas

**Backend routes** (`artifacts/api-server/src/routes/designs/`):
- `POST /api/designs/generate` — calls Gemini AI to generate schema from requirements text
- `GET /api/designs` — list all saved designs
- `POST /api/designs` — save a design
- `GET /api/designs/:id` — get a design by ID
- `DELETE /api/designs/:id` — delete a design
- `GET /api/designs/stats` — design statistics (total count, total tables, recent designs)

**DB Schema** (`lib/db/src/schema/designs.ts`):
- `designs` table: id, name, requirements, design (jsonb), createdAt, updatedAt

**AI Integration** (`lib/integrations-gemini-ai`):
- Uses Gemini 2.5 Flash via Replit AI Integrations proxy
- Prompts model to return strict JSON schema only

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
