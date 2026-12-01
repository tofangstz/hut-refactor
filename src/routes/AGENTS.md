# Route Sections (`src/routes/`)

This directory holds every route in the application, organized into **1–2 level section folders** declared in [`src/routes.ts`](../routes.ts) via `@tanstack/virtual-file-routes`.

Read the section's own `AGENTS.md` before creating or modifying a page inside it.

## Directory Map

| Folder         | Depth | Purpose                                                                                                | Guide                                              |
| -------------- | ----- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `_layouts/`    | 1     | Shared pathless layouts (`site-layout.tsx`, `notes-layout.tsx`)                                        | —                                                  |
| `home/`        | 1     | University homepage (`/`)                                                                              | [`home/AGENTS.md`](./home/AGENTS.md)               |
| `sections/`    | 2     | Main navigation hubs (`/about`, `/education`, `/research`, `/campus-life`)                             | [`sections/AGENTS.md`](./sections/AGENTS.md)       |
| `departments/` | 2     | Departments index, each department & its labs pair, shared `_components/`                              | [`departments/AGENTS.md`](./departments/AGENTS.md) |
| `offices/`     | 2     | University offices (`/offices/<slug>`), shared `_components/`                                          | [`offices/AGENTS.md`](./offices/AGENTS.md)         |
| `pages/`       | 2     | Standalone editorial, archive, and directory pages (`/news`, `/contact`, `/calendar`, …)               | [`pages/AGENTS.md`](./pages/AGENTS.md)             |
| `apps/`        | 2     | Interactive public tools and forms (`/auth`, `/feedback`, `/consultation`, `/track`, `/form/$slug`, …) | [`apps/AGENTS.md`](./apps/AGENTS.md)               |
| `admin/`       | 2     | Admin CMS tools (`/admin/*`), outside the public site layout                                           | [`admin/AGENTS.md`](./admin/AGENTS.md)             |
| `server/`      | 1     | HTTP-only server routes with `server.handlers` and no React UI                                         | [`server/AGENTS.md`](./server/AGENTS.md)           |

## Universal Route Rules

1. **Stay 1–2 levels deep.** Group routes under their domain section folder (`departments/<slug>/`, `offices/<slug>/`, `pages/<name>/`, `apps/<name>/`, `admin/<tool>/`). Never nest route folders 3+ levels deep.
2. **Declare every route in `src/routes.ts`.** Only files registered in `src/routes.ts` become routes; `src/routeTree.gen.ts` is generated (`pnpm generate-routes`) and never hand-edited.
3. **One page, one route file.** Even when siblings look alike, each page has its own route file and `createFileRoute(...)` so it can diverge freely without affecting siblings.
4. **Share only inside `_components/` or `src/components/shared/`.** Section-specific building blocks live in `<section>/_components/`. Cross-section UI lives in `src/components/shared/` or `src/components/primitive/`. Never import from another sibling route's private folder.
5. **Keep page copy in the DB content store (`page_content`).** Every content page declares its bilingual schema and defaults in `src/content/<page-id>.ts` and loads it via `pageContentQuery(id)` + `usePageContent<typeof schema>(id)` so future agent/CMS editing stays schema-validated and database-backed.
6. **Keep UI chrome, labels, and form errors in Paraglide.** Put reusable labels, `aria-label`s, and error strings in `messages/fa.json` and `messages/en.json` and call `m.<key>()` in render (never at module scope).
7. **Register public pages in `src/lib/pages.ts`.** Every public page (except dynamic item views like `/articles/$articleId`, `/form/$slug`, `/auth`, `/notes`, and splat 404 handlers) must have a registry entry in `src/lib/pages.ts` and read `<title>`/description/image via `pageText({ args, id })` + `pageMeta(...)`.
8. **RTL-first and lint-clean.** Use logical CSS properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) and run `pnpm typecheck` + `pnpm lint` after changes.
