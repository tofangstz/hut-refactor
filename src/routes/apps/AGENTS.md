# Public Apps Section (`src/routes/apps/`)

## Purpose

Interactive public tools, authentication, and user-submitted request/form flows:

- `auth/` → `/auth` (Sign-in & sign-up with Better-Auth + Altcha captcha)
- `feedback/` → `/feedback` (Public suggestions/complaints form → inbox)
- `consultation/` → `/consultation` (Student counseling request form → inbox)
- `track/` → `/track` (Tracking code lookup for submitted feedback/consultation threads)
- `form/` → `/form/$slug` (Public renderer for admin-built dynamic forms)
- `forms-redirect/` → `/forms` (Permanent redirect to `/documents`)
- `notes/` → `/notes` (Authenticated template example mounted under `_layouts/notes-layout.tsx`)

## Rules

1. **Form validation architecture:** Use `react-hook-form` + `zodResolver` with a route-local `schema.ts` tuned for UX, paired with `Field`, `FieldLabel`, `FieldError`, and `FormAlert`. Never derive client form schemas directly from backend schemas.
2. **Error handling:** Convert oRPC errors via `describeApiFailure` (`#/lib/api-error`) to show per-field errors and a top-level `FormAlert`. Disable submit while pending and preserve user input on error.
3. **Copy vs. UI strings:** Keep the page's hero heading, intro, and privacy/guidance notes in `src/content/<id>.ts` (`pageContentQuery`), while form labels, placeholders, validation errors, and receipt UI strings stay in Paraglide (`messages/{fa,en}.json`).
4. **Security & anti-abuse:** Public unauthenticated submission forms (`auth`, `feedback`, `consultation`, `form/$slug`) rely on server-side rate limiting and Altcha captcha enforced in oRPC procedures.
5. **Redirects & guards:** Keep navigation guards in `_layouts/notes-layout.tsx` (`beforeLoad`) and never rely on client guards alone for security.
