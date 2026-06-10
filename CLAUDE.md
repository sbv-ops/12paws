# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

12paws is a personal dashboard that combines the owner's health data (Whoop fitness tracker) with their dogs' GPS/battery data (Tractive collars) in a single Next.js app. Production runs at `https://12paws.whoof.pet`.

## Commands

```bash
npm run dev     # Start dev server at http://localhost:3000
npm run build   # Production build (also the de facto type check — there is no separate typecheck script)
npm run lint    # ESLint (flat config, eslint-config-next core-web-vitals + typescript)
npm start       # Serve production build
```

There is no test framework configured.

## Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4 via the `@tailwindcss/postcss` plugin — theme tokens live in `@theme inline` in `src/app/globals.css`; there is no `tailwind.config` file
- `lucide-react` for icons, `recharts` for charts, `date-fns` for dates
- Path alias `@/*` → `src/*`

## Architecture

The app is a thin BFF (backend-for-frontend): Next.js API routes under `src/app/api/` proxy two external services, and client components render the results. There is no database — all auth state lives in httpOnly cookies.

### Two integrations, two auth models

**Whoop (official OAuth2 API)** — `src/lib/whoop.ts` + `src/app/api/whoop/`
- `GET /api/whoop/auth` redirects to Whoop's OAuth consent page; `GET /api/whoop/callback` exchanges the code and stores `whoop_access_token` / `whoop_refresh_token` cookies.
- `GET /api/whoop/snapshot` refreshes the access token from the refresh-token cookie when needed, then fetches latest recovery, sleep, and strain in parallel and returns a flattened summary.
- `POST /api/whoop/webhook` receives Whoop V2 events and stores the latest event per type in a **module-level in-memory map** — this only works single-instance; the comment in the file says to swap for Vercel KV/Redis for multi-instance deployments. `GET` on the same route dumps stored events for debugging.
- Requires env vars: `WHOOP_CLIENT_ID`, `WHOOP_CLIENT_SECRET`, `WHOOP_REDIRECT_URI`.

**Tractive (unofficial community API)** — `src/lib/tractive.ts` + `src/app/api/tractive/`
- No OAuth: `POST /api/tractive/auth` takes `{ email, password }` and stores `tractive_access_token` / `tractive_user_id` cookies. The client ID is a hardcoded community value (from github.com/FAXES/tractive), not a secret.
- `GET /api/tractive/snapshot` lists trackers, fetches location + hardware per tracker with `Promise.allSettled` (partial failures tolerated), matches pets to trackers by `tracker_id`, and optionally reverse-geocodes positions.
- `POST /api/tractive/command` dispatches tracker commands (`live_on`, `live_off`, `led_on`, `buzzer_on`).
- The unofficial API does not expose activity/sleep data — only GPS, battery, and commands (noted in `src/types/index.ts`).

### Server-side conventions in `src/lib/`

- `whoop.ts` and `tractive.ts` are server-only API clients using native `fetch` with Next.js caching (`next: { revalidate: 300 }` for Whoop, `60` for Tractive). Follow this pattern for new endpoints rather than introducing axios (it's in `package.json` but unused).
- Color/label helpers (e.g. `getRecoveryColor`, `getBatteryColor`) live alongside the API clients and return hardcoded hex values matching the dashboard's traffic-light scheme.

### Frontend

- All pages are client components. The dashboard (`src/app/dashboard/page.tsx`) currently renders **mock data** from `src/lib/mock-data.ts`; its refresh handler is a stub with a comment pointing at the real `/api/whoop/snapshot` and `/api/tractive/snapshot` routes. Wiring real data means replacing the mock state there.
- Components are organized by data source: `src/components/whoop/`, `src/components/tractive/`, `src/components/dashboard/` (composition/insights), `src/components/shared/` (MetricCard, RadialProgress).
- Shared types are centralized in `src/types/index.ts` (Whoop API shapes, Tractive shapes, and app-level types like `Dog` and `HealthSnapshot`). `TractiveTokens` and other Tractive internals are defined in `src/lib/tractive.ts` instead.
- Styling is a dark theme with hardcoded hex Tailwind arbitrary values (background `#06060f`, panels `#0d0d1a`, borders `#1e1e3a`) rather than theme tokens — match these when adding UI.
- Mock data uses Russian names/locations (Москва); the UI is English.
