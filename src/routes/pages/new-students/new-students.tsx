import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ItemGroup } from "#/components/primitive/item/item";
import { LinkRow } from "#/components/shared/link-row/link-row";
import { NoticeList } from "#/components/shared/notice-list/notice-list";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import { TextLink } from "#/components/shared/text-link/text-link";
import type { schema } from "#/content/new-students";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { pageMeta } from "#/lib/seo";
import { NEW_STUDENTS_DRAWING } from "#/lib/university/drawings";
import { orpc } from "#/orpc/client";
import { m } from "#/paraglide/messages";

/*===== Queries =====*/
const newStudentPostsQuery = () => orpc.homeFeed.newStudents.queryOptions();

/*===== Route =====*/
// The page's text is its stored document (`src/content/new-students.ts`); its `<title>` and description are the
// registry's, so editing the heading here leaves search alone. The notices are the home feed's.

export const Route = createFileRoute("/_site-layout/new-students")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(pageContentQuery("new-students")),
      context.queryClient.ensureQueryData(newStudentPostsQuery()),
    ]),
  head: (args) => pageMeta({ args, ...pageText({ args, id: "new-students" }) }),
  component: NewStudentsPage,
});

/*===== Page =====*/

/**
 * A page for one audience, the year's new students: their first steps as tiles, in the order they take them, then the
 * newest notices addressed to them.
 */
function NewStudentsPage() {
  const { content } = usePageContent<typeof schema>("new-students");
  const { data: posts } = useSuspenseQuery(newStudentPostsQuery());
  const entry = page("new-students");
  const names = usePageNames();

  return (
    <>
      <PageHero
        id="new-students-title"
        crumbs={[{ label: m.nav_education(), href: "/education" }, { label: names.crumb(entry) }]}
        title={content.title}
        lede={content.lede}
        drawing={NEW_STUDENTS_DRAWING}
      />

      {/*===== First Steps =====*/}
      <section aria-labelledby="new-students-steps" className="mx-auto max-w-site px-gutter pb-section">
        <RuledHeading id="new-students-steps" number={1} title={content.stepsTitle} />
        <ItemGroup variant="strips" ordered className="mt-8">
          {content.steps.map((step, index) => (
            <LinkRow
              key={step.id}
              href={step.href}
              title={step.title}
              description={step.description}
              number={index + 1}
            />
          ))}
        </ItemGroup>
      </section>

      {/*===== Notices =====*/}
      <section aria-labelledby="new-students-notices" className="border-t bg-background-alt">
        <div className="mx-auto max-w-site px-gutter py-section">
          <RuledHeading
            id="new-students-notices"
            number={2}
            title={content.noticesTitle}
            action={<TextLink href="/news">{m.home_notices_more_all()}</TextLink>}
          />
          <div className="mt-8 max-w-4xl">
            {posts.length > 0 ? (
              <NoticeList items={posts} />
            ) : (
              <p className="text-muted-foreground">{m.section_notices_empty()}</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
