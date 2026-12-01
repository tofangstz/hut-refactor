import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";

import { buttonVariants } from "#/components/primitive/button/button.styles";
import { ItemGroup } from "#/components/primitive/item/item";
import { FileRow } from "#/components/shared/file-row/file-row";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import type { schema as departmentSchema } from "#/content/department-materials";
import type { schema } from "#/content/department-materials-labs";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { paragraphs } from "#/lib/content/text";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { absoluteUrl, jsonLd, pageMeta } from "#/lib/seo";
import { departmentDrawings } from "#/lib/university/drawings";
import { DEPARTMENTS_HREF } from "#/lib/university/navigation";
import { m } from "#/paraglide/messages";
import { localizeHref } from "#/paraglide/runtime";
import { labPeople } from "../_components/content";
import { LabPerson } from "../_components/lab-person";
import { LabEntry, OtherLabs } from "../_components/labs-sections";

const SLUG = "materials";
const PAGE_ID = "department-materials-labs";
const DEPARTMENT_ID = "department-materials";

/*===== Route =====*/
// The page's text is its stored document (`src/content/department-materials-labs.ts`); its `<title>`, description and JSON-LD
// are the registry's, so updating the heading leaves search metadata alone.

export const Route = createFileRoute("/_site-layout/departments/materials/labs")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(pageContentQuery(PAGE_ID)),
      context.queryClient.ensureQueryData(pageContentQuery(DEPARTMENT_ID)),
    ]),
  head: (args) => {
    const { title, description, image } = pageText({ args, id: PAGE_ID });
    return {
      ...pageMeta({ args, title, description, image }),
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "Place",
          name: title,
          url: absoluteUrl({ matches: args.matches, path: localizeHref(page(PAGE_ID).path) }),
          containedInPlace: { "@type": "CollegeOrUniversity", name: m.site_name() },
        }),
      ],
    };
  },
  component: LabsPage,
});

/*===== Page =====*/

/**
 * The materials engineering labs as a ruled sheet: the introduction with the lab experts beside it, the labs with
 * what they're for and their equipment, the supervisors, the files, and the way to the other departments' labs.
 */
function LabsPage() {
  const names = usePageNames();
  const { content } = usePageContent<typeof schema>(PAGE_ID);
  const { content: department } = usePageContent<typeof departmentSchema>(DEPARTMENT_ID);
  const { supervisors, experts } = labPeople(department);
  const drawings = departmentDrawings(SLUG);
  const labs = content.labs.items;
  const files = content.files.items;
  const departmentPage = page(DEPARTMENT_ID);

  let number = 0;
  return (
    <>
      <PageHero
        id="labs-title"
        crumbs={[
          { label: m.nav_education_departments(), href: DEPARTMENTS_HREF },
          { label: names.name(departmentPage), href: departmentPage.path },
          { label: m.nav_research_labs() },
        ]}
        title={content.title}
        lede={content.lede}
        drawing={drawings?.lab}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#labs-list" className={buttonVariants({ variant: "highlight", size: "lg" })}>
            {m.labs_cta_list({ count: labs.length })}
            <ArrowLeftIcon data-icon="inline-end" className="ltr:-scale-x-100" />
          </a>
          {supervisors.length > 0 && (
            <a href="#labs-people" className={buttonVariants({ variant: "outline", size: "lg" })}>
              {m.labs_cta_people()}
            </a>
          )}
        </div>
      </PageHero>

      {/*===== Introduction =====*/}
      {content.intro.text && (
        <section aria-labelledby="labs-intro" className="border-t">
          <div className="mx-auto max-w-site px-gutter py-section">
            <RuledHeading id="labs-intro" number={++number} title={content.intro.title} />
            <div className="mt-8 grid gap-10 lg:grid-cols-12">
              <div className="grid content-start gap-5 lg:col-span-7">
                {paragraphs(content.intro.text).map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} dir="auto" className="text-body-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
              {experts.length > 0 && (
                <div className="grid content-start gap-4 lg:col-span-5">
                  <h3 className="text-kicker text-muted-foreground">{content.experts.title}</h3>
                  {experts.map((member) => (
                    <LabPerson key={member.id} member={member} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/*===== Labs =====*/}
      {labs.length > 0 && (
        <section id="labs-list" aria-labelledby="labs-list-title" className="scroll-mt-24 border-t bg-background-alt">
          <div className="mx-auto max-w-site px-gutter py-section">
            <RuledHeading id="labs-list-title" number={++number} title={content.labs.title} />
            <ol className="mt-8 border-t">
              {labs.map((lab, index) => (
                <li key={lab.id} className="border-b">
                  <LabEntry lab={lab} index={index} />
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/*===== Supervisors =====*/}
      {supervisors.length > 0 && (
        <section id="labs-people" aria-labelledby="labs-people-title" className="scroll-mt-24 border-t">
          <div className="mx-auto max-w-site px-gutter py-section">
            <RuledHeading id="labs-people-title" number={++number} title={content.supervisors.title} />
            <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {supervisors.map((member) => (
                <li key={member.id}>
                  <LabPerson member={member} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/*===== Files and Other Labs =====*/}
      <section aria-labelledby="labs-files-title" className="border-t bg-background-alt">
        <div className="mx-auto max-w-site px-gutter py-section">
          {files.length > 0 && (
            <>
              <RuledHeading id="labs-files-title" number={++number} title={content.files.title} />
              <ItemGroup variant="ruled" className="mt-8">
                {files.map((file) => (
                  <FileRow key={file.id} title={file.title} url={file.file.url} format={file.file.format} />
                ))}
              </ItemGroup>
            </>
          )}
          <OtherLabs slug={SLUG} hasFiles={files.length > 0} />
        </div>
      </section>
    </>
  );
}
