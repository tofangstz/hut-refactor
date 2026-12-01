# Departments Section (`src/routes/departments/`)

## Purpose

Academic departments directory and each department's paired overview + laboratories pages:

- `index/departments.tsx` → `/departments` (all departments shelf & summary counts)
- `<slug>/departments-<slug>.tsx` → `/departments/<slug>` (department overview, fields, faculty, labs summary, curriculum files)
- `<slug>/departments-<slug>-labs.tsx` → `/departments/<slug>/labs` (labs ledger, equipment chips, supervisors/experts, lab files)
- `splat/departments-slug-splat.tsx` → `/departments/$slug/$` (section-scoped 404 page)

## Folder Convention

Each department lives in a single 2nd-level folder `src/routes/departments/<slug>/` containing **both** routes as a pair:

- `departments-<slug>.tsx`
- `departments-<slug>-labs.tsx`
- Optional `components/` only if that specific department needs a bespoke section not shared with siblings.

## Shared Building Blocks (`_components/`)

Import standard department UI from `../_components/` instead of duplicating across departments:

- `content.ts` — Shared types (`DepartmentContent`, `LabsContent`, `Member`, `Field`, `Track`, `Lab`, `LabMember`) and pure helpers (`departmentPeople`, `labPeople`, `admitsStudents`, `isoToDate`).
- `search-params.ts` — `departmentSearchSchema`, `departmentSearchDefaults`, `RANK_FILTERS`, `RankFilter` (`?rank=`).
- `hero.tsx` — `Hero` (signature drawing, breadcrumb, title/lede, CTAs, dimension-line figures).
- `about.tsx` — `About` (section 01: quote, paragraphs, milestone timeline, head card, office staff items).
- `fields.tsx` — `Fields` (section 02: field cards with drawings and BSc/MSc degree tracks).
- `faculty.tsx` & `member-card.tsx` — `Faculty` (section 03: rank filter tabs + faculty grid).
- `labs.tsx` — `Labs` (section 04: pine band with numbered labs list, booking contact card, link to `/labs`).
- `documents.tsx` — `Documents` (section 05: BSc/MSc curriculum files with collapsible archive).
- `others.tsx` — `OtherDepartments` (footer links to sibling departments + `updatedAt`).
- `lab-person.tsx` & `labs-sections.tsx` — `LabPerson`, `LabEntry`, `OtherLabs` for the `/labs` page.

## Layout & Customization Rules

- **Customize locally without breaking siblings:** If one department wants a unique section or layout, compose it directly inside `departments/<slug>/departments-<slug>.tsx` (or add a local `components/` file inside that slug folder). Only modify `_components/` when the change intentionally applies to all departments.
- **Hide empty sections cleanly:** Omit `Fields`, `Labs`, `Documents`, or labs-page sections when their arrays are empty; on the `/labs` page, increment the `RuledHeading` counter dynamically so numbers never skip.
- **Keep both documents paired:** A department page loads both `department-<slug>` and `department-<slug>-labs`; the labs page reads lab supervisors/experts from `department-<slug>` (`member.lab`).

## Adding a New Department

1. Add the pair via `departmentPages({ slug, ... })` in `src/lib/pages.ts` and register the department in `DEPARTMENTS` (`src/lib/university/navigation.ts`) + drawings in `src/lib/university/drawings.ts`.
2. Create `src/content/department-<slug>.ts` and `src/content/department-<slug>-labs.ts`, and register both in `src/content/pages.ts`.
3. Create `src/routes/departments/<slug>/departments-<slug>.tsx` and `departments-<slug>-labs.tsx` (copy `ee/` as the template and update `SLUG`, `PAGE_ID`, `LABS_ID`, and route strings).
4. Register both routes in `src/routes.ts`.
5. Run `pnpm typecheck && pnpm lint && pnpm vitest run src/lib/pages.test.ts`.
