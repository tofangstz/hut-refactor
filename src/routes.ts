import { existsSync, readdirSync } from "node:fs";

import { index, layout, rootRoute, route } from "@tanstack/virtual-file-routes";

/*===== Design Studies =====*/

const STUDIES = `${import.meta.dirname}/routes/design_study`;

type StudyPlace = "site" | "bare" | "admin";

/**
 * A design study is a gitignored slice served at `/design-study/<topic>` (the `design-study` skill). Its route file's
 * name says where it is mounted: `design-study-<topic>.tsx` inside the site's layout, `.bare.tsx` outside every layout
 * (a header or footer study), `.admin.tsx` in the admin layout. Studies are found on disk, so a checkout has only the
 * studies it holds, and deleting one's folder removes its route once the dev server restarts. A production build mounts
 * none, though a dev server running beside it writes them back into `routeTree.gen.ts` within seconds, so stop it before
 * building on a machine with studies.
 */
function designStudies(place: StudyPlace) {
  if (process.env.NODE_ENV === "production" || !existsSync(STUDIES)) return [];
  return readdirSync(STUDIES).flatMap((folder) => {
    const topic = folder.replaceAll("_", "-");
    const file = `design-study-${topic}${place === "site" ? "" : `.${place}`}.tsx`;
    return existsSync(`${STUDIES}/${folder}/${file}`)
      ? [route(`/design-study/${topic}`, `design_study/${folder}/${file}`)]
      : [];
  });
}

/*===== Routes =====*/

// The route tree, declared in code so `src/routes/` stays organized in clear 1–2 level section folders
// (CLAUDE.md → Route Slices). File paths are relative to `src/routes/`. The TanStack Start plugin turns this into
// `src/routeTree.gen.ts`.
export const routes = rootRoute("__root.tsx", [
  layout("_layouts/site-layout.tsx", [
    /*------ Home ------*/
    index("home/home.tsx"),

    /*------ Menu Sections ------*/
    route("/about", "sections/about/about.tsx"),
    route("/education", "sections/education/education.tsx"),
    route("/research", "sections/research/research.tsx"),
    route("/campus-life", "sections/campus-life/campus-life.tsx"),

    /*------ Departments ------*/
    // Each department and its labs page are routes of their own, paired inside `departments/<slug>/`.
    route("/departments", "departments/index/departments.tsx"),
    route("/departments/ee", "departments/ee/departments-ee.tsx"),
    route("/departments/ee/labs", "departments/ee/departments-ee-labs.tsx"),
    route("/departments/ce", "departments/ce/departments-ce.tsx"),
    route("/departments/ce/labs", "departments/ce/departments-ce-labs.tsx"),
    route("/departments/mech", "departments/mech/departments-mech.tsx"),
    route("/departments/mech/labs", "departments/mech/departments-mech-labs.tsx"),
    route("/departments/bme", "departments/bme/departments-bme.tsx"),
    route("/departments/bme/labs", "departments/bme/departments-bme-labs.tsx"),
    route("/departments/materials", "departments/materials/departments-materials.tsx"),
    route("/departments/materials/labs", "departments/materials/departments-materials-labs.tsx"),
    route("/departments/chem", "departments/chem/departments-chem.tsx"),
    route("/departments/chem/labs", "departments/chem/departments-chem-labs.tsx"),
    route("/departments/mining", "departments/mining/departments-mining.tsx"),
    route("/departments/mining/labs", "departments/mining/departments-mining-labs.tsx"),
    route("/departments/bs", "departments/bs/departments-bs.tsx"),
    route("/departments/bs/labs", "departments/bs/departments-bs-labs.tsx"),
    route("/departments/$slug/$", "departments/splat/departments-slug-splat.tsx"),

    /*------ Offices ------*/
    // Each office is a route of its own. Any other address under `/offices/` renders the section's not-found page.
    route("/offices/president", "offices/president/offices-president.tsx"),
    route("/offices/vp-education", "offices/vp-education/offices-vp-education.tsx"),
    route("/offices/graduate", "offices/graduate/offices-graduate.tsx"),
    route("/offices/press", "offices/press/offices-press.tsx"),
    route("/offices/recruitment", "offices/recruitment/offices-recruitment.tsx"),
    route("/offices/library", "offices/library/offices-library.tsx"),
    route("/offices/public-relations", "offices/public-relations/offices-public-relations.tsx"),
    route("/offices/international", "offices/international/offices-international.tsx"),
    route("/offices/shahed", "offices/shahed/offices-shahed.tsx"),
    route("/offices/incubator", "offices/incubator/offices-incubator.tsx"),
    route("/offices/academic-services", "offices/academic-services/offices-academic-services.tsx"),
    route("/offices/alumni-affairs", "offices/alumni-affairs/offices-alumni-affairs.tsx"),
    route("/offices/sports", "offices/sports/offices-sports.tsx"),
    route("/offices/online-learning", "offices/online-learning/offices-online-learning.tsx"),
    route("/offices/continuing-education", "offices/continuing-education/offices-continuing-education.tsx"),
    route("/offices/vp-student-affairs", "offices/vp-student-affairs/offices-vp-student-affairs.tsx"),
    route("/offices/vp-admin", "offices/vp-admin/offices-vp-admin.tsx"),
    route("/offices/research-affairs", "offices/research-affairs/offices-research-affairs.tsx"),
    route("/offices/industry", "offices/industry/offices-industry.tsx"),
    route("/offices/central-lab", "offices/central-lab/offices-central-lab.tsx"),
    route("/offices/welfare", "offices/welfare/offices-welfare.tsx"),
    route("/offices/dorms", "offices/dorms/offices-dorms.tsx"),
    route("/offices/dining", "offices/dining/offices-dining.tsx"),
    route("/offices/discipline", "offices/discipline/offices-discipline.tsx"),
    route("/offices/associations", "offices/associations/offices-associations.tsx"),
    route("/offices/clubs", "offices/clubs/offices-clubs.tsx"),
    route("/offices/organizations", "offices/organizations/offices-organizations.tsx"),
    route("/offices/$", "offices/splat/offices-splat.tsx"),

    /*------ Standalone Pages ------*/
    route("/alumni", "pages/alumni/alumni.tsx"),
    route("/articles/$articleId", "pages/articles/articles-article-id.tsx"),
    route("/calendar", "pages/calendar/calendar.tsx"),
    route("/contact", "pages/contact/contact.tsx"),
    route("/documents", "pages/documents/documents.tsx"),
    route("/new-students", "pages/new-students/new-students.tsx"),
    route("/news", "pages/news/news.tsx"),
    route("/payments", "pages/payments/payments.tsx"),
    route("/phonebook", "pages/phonebook/phonebook.tsx"),
    route("/privacy", "pages/privacy/privacy.tsx"),
    route("/publications", "pages/publications/publications.tsx"),
    route("/services", "pages/services/services.tsx"),
    route("/sitemap", "pages/sitemap/sitemap-page.tsx"),

    /*------ Interactive Public Apps ------*/
    route("/auth", "apps/auth/auth.tsx"),
    route("/consultation", "apps/consultation/consultation.tsx"),
    route("/feedback", "apps/feedback/feedback.tsx"),
    route("/form/$slug", "apps/form/form-slug.tsx"),
    route("/track", "apps/track/track.tsx"),
    layout("_layouts/notes-layout.tsx", [route("/notes", "apps/notes/notes.tsx")]),

    ...designStudies("site"),
  ]),
  ...designStudies("bare"),

  /*===== Moved Pages =====*/
  // Old addresses that answer with a permanent redirect to the page's new one.
  route("/forms", "apps/forms-redirect/forms.ts"),

  /*===== Admin =====*/
  // Outside the site's layout: these are tools with their own top bar, not pages of the site.
  layout("admin/admin-layout.tsx", [
    route("/admin/articles", "admin/articles/admin-articles.tsx"),
    route("/admin/articles/$draftId", "admin/articles-draft/admin-articles-draft-id.tsx"),
    route("/admin/articles/$draftId/preview", "admin/articles-preview/admin-articles-draft-id-preview.tsx"),
    route("/admin/hero", "admin/hero/admin-hero.tsx"),
    route("/admin/forms", "admin/forms/admin-forms.tsx"),
    route("/admin/forms/$formId", "admin/forms-editor/admin-forms-form-id.tsx"),
    route("/admin/forms/$formId/results", "admin/forms-results/admin-forms-form-id-results.tsx"),
    route("/admin/inbox", "admin/inbox/admin-inbox.tsx"),
    route("/admin/inbox/$code", "admin/inbox-thread/admin-inbox-code.tsx"),
    route("/admin/phonebook", "admin/phonebook/admin-phonebook.tsx"),
    route("/admin/phonebook/$unitId", "admin/phonebook-unit/admin-phonebook-unit-id.tsx"),
    route("/admin/calendar", "admin/calendar/admin-calendar.tsx"),
    route("/admin/calendar/$semesterId", "admin/calendar-semester/admin-calendar-semester-id.tsx"),
    route("/admin/pages", "admin/pages/admin-pages.tsx"),
    route("/admin/pages/$pageId", "admin/pages-meta/admin-pages-page-id.tsx"),
    ...designStudies("admin"),
  ]),

  /*===== Server Routes =====*/
  // No component: each answers HTTP requests itself (`server.handlers`).
  route("/api/auth/$", "server/api-auth.ts"),
  route("/rpc/$", "server/rpc.ts"),
  route("/healthz", "server/healthz.ts"),
  route("/robots.txt", "server/robots.ts"),
  route("/sitemap.xml", "server/sitemap.ts"),
  route("/calendar.ics", "server/calendar-ics.ts"),
]);
