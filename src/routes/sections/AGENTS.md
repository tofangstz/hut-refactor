# Menu Sections (`src/routes/sections/`)

## Purpose

Top-level landing hubs corresponding to the four primary navigation sections:

- `about/` → `/about` (University overview, leadership, contact, latest news)
- `education/` → `/education` (Departments, academic services, upcoming calendar dates, education notices)
- `research/` → `/research` (Research offices, labs, publications, research notices)
- `campus-life/` → `/campus-life` (Student welfare, dorms, dining, clubs, campus notices)

## Layout Anatomy

Every section hub follows the same calm editorial grid:

1. **`PageHero`** — Breadcrumb (`names.crumb(entry)`), `content.title`, `content.lede`, and its signature drawing from `NAV_DRAWINGS[sectionId]`.
2. **Section 01 (Lead)** — `RuledHeading` (`number={1}`) over `ItemGroup variant="strips" className="lg:grid-cols-3"` of numbered `LinkRow` cards (`content.lead.links`).
3. **Links + Live Feed Band** (`border-t bg-background-alt`, `lg:grid-cols-12`):
   - `lg:col-span-7`: Numbered `RuledHeading` + `RuledLinks` for each group in `content.groups`.
   - `lg:col-span-5`: Live feed column (`NoticeList` from `homeFeed` + `TextLink` to `/news?kind=...`), plus section-specific widgets (e.g. `education/components/upcoming-dates.tsx`).

## Data & Content Contract

- **Page content:** `src/content/<section>.ts` (`title`, `lede`, `lead`, `groups`, `newsTitle`), loaded via `pageContentQuery(id)`.
- **Navigation links live in the page's document** (seeded from menu links initially, then owned independently by the page document).
- **Live feed:** `orpc.homeFeed.get` or `orpc.homeFeed.latest` (and `orpc.calendar.current` for `/education`).

## Adding a New Menu Section

1. Add the section ID to `SectionId` and its page entry (`group: "section"`) in `src/lib/pages.ts`, plus its drawing in `NAV_DRAWINGS`.
2. Create `src/content/<slug>.ts` and register it in `src/content/pages.ts`.
3. Create `src/routes/sections/<slug>/<slug>.tsx` by copying `sections/about/about.tsx` as a baseline.
4. Register `route("/<slug>", "sections/<slug>/<slug>.tsx")` under `_layouts/site-layout.tsx` in `src/routes.ts`.
5. Run `pnpm typecheck && pnpm lint && pnpm vitest run src/lib/pages.test.ts`.
