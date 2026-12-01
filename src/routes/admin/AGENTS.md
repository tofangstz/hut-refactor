# Admin Section (`src/routes/admin/`)

## Purpose

Internal CMS tools for university administrators (`/admin/*`), mounted outside the public site header/footer under `admin/admin-layout.tsx`:

- `articles/`, `articles-draft/`, `articles-preview/` → `/admin/articles/*` (Tiptap article editor, cover & gallery uploads, scheduling, preview)
- `hero/` → `/admin/hero` (Homepage hero carousel slides)
- `forms/`, `forms-editor/`, `forms-results/` → `/admin/forms/*` (Dynamic form builder & submissions/CSV export)
- `inbox/`, `inbox-thread/` → `/admin/inbox/*` (Feedback & consultation responses)
- `phonebook/`, `phonebook-unit/` → `/admin/phonebook/*` (Directory units & staff phone numbers)
- `calendar/`, `calendar-semester/` → `/admin/calendar/*` (Academic semesters, dates, and rules)
- `pages/`, `pages-meta/` → `/admin/pages/*` (Page display names, SEO titles, meta descriptions, share images)

## Layout & Auth Rules

- **Single layout guard:** `admin-layout.tsx` checks `orpc.session.viewer` in `beforeLoad`, redirecting signed-out users to `/auth` and non-admins to `roleHomePath(viewer.role)`. Every backend write/read procedure still enforces `requireRoleMiddleware("admin")` independently.
- **Admin visual language:** Admin tools use the cyan `--edit` accent family (`variant="edit"`, `edit-outline`, `edit-quiet`, `edit-on-band`, `edit-tool`, `edit-popup`, `edit-ring`) to visually distinguish administrative controls from public site actions.
- **Not in `src/lib/pages.ts`:** Admin routes are excluded from the public page registry and sitemap.

## Adding a New Admin Tool

1. Create the backend oRPC feature under `src/orpc/<feature>/` with `requireRoleMiddleware("admin")`.
2. Create 2nd-level route folder(s) under `src/routes/admin/<tool>/` (e.g. `admin/<tool>/` and `admin/<tool>-detail/`).
3. Register the route(s) under `layout("admin/admin-layout.tsx", [...])` in `src/routes.ts`.
4. Add the navigation item to `src/routes/admin/components/admin-sidebar.tsx` with Paraglide labels.
5. Invalidate affected TanStack Query keys (`orpc.<feature>.<proc>.key()`) after mutations so both admin views and public pages refresh cleanly.
