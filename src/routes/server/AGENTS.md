# Server Routes (`src/routes/server/`)

## Purpose

HTTP-only TanStack Start server routes (`server: { handlers }` on `createFileRoute`, no React `component`):

- `api-auth.ts` → `/api/auth/$` (Better-Auth handler with per-IP rate limiting)
- `rpc.ts` → `/rpc/$` (oRPC HTTP adapter + CSRF/origin checks + rate limiting)
- `healthz.ts` → `/healthz` (Container/deploy health check)
- `robots.ts` → `/robots.txt` (Crawler rules)
- `sitemap.ts` → `/sitemap.xml` (Dynamic XML sitemap built from `src/lib/pages.ts`, `page.dates`, and published articles)
- `calendar-ics.ts` → `/calendar.ics` (iCalendar feed for the current semester)

## Rules

- **Prefer oRPC procedures for app data.** Only add a file in `src/routes/server/` for non-oRPC HTTP protocols (webhooks, Better-Auth, XML/ICS/text feeds, health probes).
- **Server-only imports stay behind `.server.ts`.** Keep DB queries, rate limiters, and secrets inside `.server.ts` modules.
- **No `createServerFn`.** Follow the repo's oRPC-only rule for all application RPCs.
- **Register in `src/routes.ts`** under the `/*===== Server Routes =====*/` section.
