# Standalone Pages Section (`src/routes/pages/`)

## Purpose

Public informational, editorial, archive, and directory pages that are neither a menu section hub, a department, nor an office:

- **Editorial & informational:** `alumni/`, `contact/`, `new-students/`, `privacy/`, `publications/`, `sitemap/`
- **Searchable link hubs (`LinkHub`):** `services/`, `payments/`
- **Live-data directories & archives:** `news/`, `articles/` (`/articles/$articleId`), `calendar/`, `phonebook/`, `documents/`

## Patterns & Shared Components

- **Searchable link directories** (`/services`, `/payments`): Use `LinkHub` (`#/components/shared/link-hub/link-hub`) with URL-backed `?group=` and `?q=` search params.
- **Ruled editorial sheets** (`/alumni`, `/new-students`, `/privacy`, `/publications`, `/contact`): Compose `PageHero` + alternating `<section>` bands with `RuledHeading` (`number={...}`), `ItemGroup`, `LinkRow`, `FileRow`, and `NoticeList`.
- **Live directories** (`/news`, `/calendar`, `/phonebook`, `/documents`): Combine `pageContentQuery(id)` for the page's hero/headings/intros with feature oRPC queries (`homeFeed`, `calendar`, `directory`, `form`, `articleDraft`) for the live records.
- **Article detail (`/articles/$articleId`):** Dynamic content view (not in `src/lib/pages.ts`). Keeps an admin-only shortcut button to `/admin/articles/$draftId` via `orpc.session.viewer`.

## Rules

- **Keep page copy in `src/content/<id>.ts`.** Even live directories like `/news`, `/calendar`, and `/phonebook` load their hero heading/lede from `page_content`.
- **URL state for filters & pagination.** Validate `?q`, `?group`, `?kind`, `?page`, `?cohort`, etc. via `validateSearch` and `stripSearchParams` so links are shareable and clean.
- **Register every non-dynamic page** in `src/lib/pages.ts` (`group: "standalone"` or `"app"`) and wire its route in `src/routes.ts`.
