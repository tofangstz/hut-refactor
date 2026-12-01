import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import type { schema } from "#/content/department-materials";
import type { schema as labsSchema } from "#/content/department-materials-labs";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { absoluteUrl, jsonLd, pageMeta } from "#/lib/seo";
import { departmentDrawings } from "#/lib/university/drawings";
import { m } from "#/paraglide/messages";
import { localizeHref } from "#/paraglide/runtime";
import { About } from "../_components/about";
import { departmentPeople } from "../_components/content";
import { Documents } from "../_components/documents";
import { Faculty } from "../_components/faculty";
import { Fields } from "../_components/fields";
import { Hero } from "../_components/hero";
import { Labs } from "../_components/labs";
import { OtherDepartments } from "../_components/others";
import { departmentSearchDefaults, departmentSearchSchema, type RankFilter } from "../_components/search-params";

const SLUG = "materials";
const PAGE_ID = "department-materials";
const LABS_ID = "department-materials-labs";

/*===== Route =====*/
// The page's text is its stored document (`src/content/department-materials.ts`); its `<title>`, description and JSON-LD are
// the registry's, so updating the heading leaves search metadata alone.

export const Route = createFileRoute("/_site-layout/departments/materials")({
  validateSearch: departmentSearchSchema,
  // Keeps the default out of the URL: `/departments/materials`, not `/departments/materials?rank=all`.
  search: { middlewares: [stripSearchParams(departmentSearchDefaults)] },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(pageContentQuery(PAGE_ID)),
      context.queryClient.ensureQueryData(pageContentQuery(LABS_ID)),
    ]),
  head: (args) => {
    const { title, description, image } = pageText({ args, id: PAGE_ID });
    return {
      ...pageMeta({ args, title, description, image }),
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: title,
          description,
          url: absoluteUrl({ matches: args.matches, path: localizeHref(page(PAGE_ID).path) }),
          parentOrganization: { "@type": "CollegeOrUniversity", name: m.site_name() },
        }),
      ],
    };
  },
  component: DepartmentPage,
});

/*===== Page =====*/

/**
 * The materials engineering department: its name over its signature drawing, the intro and who runs it, its fields,
 * faculty, labs and curriculum files, and the other departments.
 */
function DepartmentPage() {
  const { rank } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { content, updatedAt } = usePageContent<typeof schema>(PAGE_ID);
  const { content: labs } = usePageContent<typeof labsSchema>(LABS_ID);
  const people = departmentPeople(content);
  const drawings = departmentDrawings(SLUG);

  // A filter, not a new page: no history entry and no jump to the top.
  const changeRank = (next: RankFilter) =>
    void navigate({ search: (prev) => ({ ...prev, rank: next }), replace: true, resetScroll: false });

  return (
    <>
      <Hero
        pageId={PAGE_ID}
        content={content}
        faculty={people.faculty}
        labCount={labs.labs.items.length}
        drawings={drawings}
      />
      <About content={content} people={people} />
      {content.fields.items.length > 0 && <Fields fields={content.fields} drawings={drawings} />}
      <Faculty
        title={content.faculty.title}
        faculty={people.faculty}
        head={people.head}
        rank={rank}
        onRankChange={changeRank}
      />
      {labs.labs.items.length > 0 && (
        <Labs
          slug={SLUG}
          title={content.labs.title}
          labs={labs.labs.items}
          contact={people.staff[0]}
          drawings={drawings}
        />
      )}
      <Documents content={content} />
      <OtherDepartments slug={SLUG} updatedAt={updatedAt} />
    </>
  );
}
