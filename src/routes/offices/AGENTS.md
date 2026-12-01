# Offices Section (`src/routes/offices/`)

## Purpose

Every university vice-presidency, administrative office, center, and student-affairs unit (`/offices/<slug>`), plus `splat/offices-splat.tsx` (`/offices/$`) for unknown office URLs.

## Visual & Layout Anatomy

Offices share a consistent "ruled sheet" page architecture:

1. **`PageHero`** — Breadcrumb (`menuSection` + `names.crumb(entry)`), `content.title`, `content.lede`, drawing from `officeDrawing("<slug>")`, and `<ContactLines contact={content.contact} />` inside the hero children slot.
2. **Auto-numbered sections** — Build a `sections: Section[]` array in reading order, omitting any empty section, then map over it with `RuledHeading` (`number={index + 1}`) so section numbers never skip. Alternate `bg-background` and `bg-background-alt` (`section.band`).
3. **Common section order** (include only what the office has):
   - Online systems & quick links (`OfficeTools`)
   - About / intro + duties + optional office head (`PersonCard`)
   - Structured lists / sub-units / services (`CardList`)
   - Office-specific sections (e.g. `library/components/hours.tsx`, `press/components/shelf.tsx`, downloadable files via `FileRow`, FAQ via `Questions`)
   - Office notices (`NoticeList` from `orpc.homeFeed.latest` for the office's `NOTICE_CATEGORY`)
   - People roster (`PeopleRoster`)
4. **Updated timestamp footer** — Shown when `updatedAt` is non-null.

## Shared Building Blocks (`_components/`)

Import standard office blocks from `../_components/`:

- `contact-lines.tsx` — `ContactLines({ contact })` (phone, fax, email, place, hours).
- `tools.tsx` — `OfficeTools({ tools })` (systems desk with hub drawing + quick links strips).
- `card-list.tsx` — `CardList({ list })` (auto-switches between `strips`, `index-wide`, and `index` layouts based on links/descriptions).
- `person.tsx` — `PersonCard({ person, kicker? })` and `PeopleRoster({ people, ordered? })` (supports standard staff/heads and `term`-based former presidents).
- `faq.tsx` — `Questions({ entries })` (accessible accordion FAQ).

Keep truly unique widgets local inside `src/routes/offices/<slug>/components/` (examples: `library/components/hours.tsx`, `press/components/shelf.tsx`).

## Data & Content Contract

- Each office owns `src/content/office-<slug>.ts` loaded via `pageContentQuery("office-<slug>")`.
- `<title>`, meta description, share image, and JSON-LD (`GovernmentOffice`) come from `pageText({ args, id: PAGE_ID })`, never from editable page body fields.

## Adding a New Office

1. Add `officePage({ slug, ... })` to `src/lib/pages.ts`, add its link in `src/lib/university/navigation.ts`, and optionally add a drawing in `src/lib/university/drawings.ts`.
2. Create `src/content/office-<slug>.ts` and register it in `src/content/pages.ts`.
3. Create `src/routes/offices/<slug>/offices-<slug>.tsx` by copying the closest sibling (e.g. `academic-services` for tools+about+notices+staff, `central-lab` for lists+files+head, `welfare` for FAQ+tools).
4. Register `route("/offices/<slug>", "offices/<slug>/offices-<slug>.tsx")` in `src/routes.ts`.
5. Run `pnpm typecheck && pnpm lint && pnpm vitest run src/lib/pages.test.ts`.
