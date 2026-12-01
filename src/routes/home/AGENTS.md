# Home Section (`src/routes/home/`)

## Purpose

The university's front page (`/`), serving as the primary entry point for prospective students, current students, faculty, and visitors.

## Files

- `home.tsx` — Route definition (`index("home/home.tsx")` inside `_layouts/site-layout.tsx`), loaders, JSON-LD (`CollegeOrUniversity`), and vertical band composition.
- `content.ts` — `useHomeContent()` hook reading `pageContentQuery("home")` typed against `src/content/home.ts`.
- `icons.ts` — Icon mapping for home quick-service tiles.
- `components/` — One file per homepage band (`hero.tsx`, `hero-carousel.tsx`, `service-rail.tsx`, `welcome.tsx`, `glance.tsx`, `news-section.tsx`, `courses.tsx`, `semester-section.tsx`, `achievements.tsx`, `incubator.tsx`, `arc.tsx`).

## Visual & Layout Rules

- **Band rhythm:** Alternate `bg-background`, `bg-background-alt`, and pine `bg-band text-on-band` bands across full-bleed sections, each constrained internally with `mx-auto max-w-site px-gutter`.
- **Hero performance:** Keep the hero slide image eagerly loaded (`priority`) and avoid blocking above-the-fold rendering on non-critical client effects.
- **No page-level `<title>` override:** Home uses `m.site_name()` as its title (only description and share image come from `pageText({ args, id: "home" })`).

## Data & Content Contract

- **Editable copy & stats:** `src/content/home.ts` via `pageContentQuery("home")` (`useHomeContent()`).
- **Live feeds:** `orpc.homeFeed.get` (news, notices, achievements, courses, incubator), `orpc.heroSlide.list` (hero slides), and `orpc.calendar.current` (current semester dates).
- Preload all four queries in `Route.loader` with `context.queryClient.ensureQueryData(...)` so SSR renders complete HTML.
