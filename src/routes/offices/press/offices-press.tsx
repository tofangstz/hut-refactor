import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ClockIcon } from "lucide-react";
import type { ReactNode } from "react";

import { ItemGroup } from "#/components/primitive/item/item";
import { FileRow } from "#/components/shared/file-row/file-row";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import type { schema } from "#/content/office-press";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { paragraphs } from "#/lib/content/text";
import { formatDate } from "#/lib/locale";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { absoluteUrl, jsonLd, pageMeta } from "#/lib/seo";
import { officeDrawing } from "#/lib/university/drawings";
import { orpc } from "#/orpc/client";
import { m } from "#/paraglide/messages";
import { localizeHref } from "#/paraglide/runtime";
import { CardList } from "../_components/card-list";
import { ContactLines } from "../_components/contact-lines";
import { type OfficePerson, PersonCard } from "../_components/person";
import { Shelf } from "./components/shelf";
import { PAGE_ID, type PressContent } from "./content";

/*===== Queries =====*/

/** Its files are the forms library's sections the document names. */
const filesQuery = (keys: string[]) => orpc.library.sections.queryOptions({ input: { keys } });

/*===== Route =====*/
// The page's text is its stored document (`src/content/office-press.ts`); its `<title>`, description and JSON-LD are
// the registry's.

export const Route = createFileRoute("/_site-layout/offices/press")({
  loader: async ({ context }) => {
    const { content } = await context.queryClient.ensureQueryData(pageContentQuery(PAGE_ID));
    await context.queryClient.ensureQueryData(filesQuery((content as PressContent).files));
  },
  head: (args) => {
    const { title, description, image } = pageText({ args, id: PAGE_ID });
    return {
      ...pageMeta({ args, title, description, image }),
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "GovernmentOffice",
          name: title,
          description,
          url: absoluteUrl({ matches: args.matches, path: localizeHref(page(PAGE_ID).path) }),
          parentOrganization: { "@type": "CollegeOrUniversity", name: m.site_name() },
        }),
      ],
    };
  },
  component: PressPage,
});

/*===== Page =====*/

type Section = { id: string; title: ReactNode; body: ReactNode };

/**
 * The university press as a ruled sheet: who it is and how to reach it, then numbered sections for what it is (with its
 * head beside that), its books on shelves, its council and its files. A section with nothing in it is left out, and the numbers
 * follow what is shown.
 */
function PressPage() {
  const { content, updatedAt } = usePageContent<typeof schema>(PAGE_ID);
  const { data: files } = useSuspenseQuery(filesQuery(content.files));
  const entry = page(PAGE_ID);
  const names = usePageNames();
  const menuSection = entry.section && page(entry.section);
  const { about, head, shelves, lists } = content;

  /*------ Sections ------*/
  // Built in order, then numbered, so the numbers never skip.
  const sections: Section[] = [];
  // The press has no staff to put its head among, so the head keeps this section even with no intro.
  if (about.intro || head) {
    sections.push({
      id: "about",
      title: about.title,
      body: <About intro={about.intro} head={head} />,
    });
  }
  // List sections keep the ids the office's lists had (`list-<id>`), so links to them still land.
  for (const shelf of shelves) {
    sections.push({
      id: `list-${shelf.id}`,
      title: shelf.title,
      body: <Shelf shelf={shelf} />,
    });
  }
  for (const list of lists) {
    sections.push({
      id: `list-${list.id}`,
      title: list.title,
      body: <CardList list={list} />,
    });
  }
  for (const section of files) {
    sections.push({
      id: section.key,
      title: section.title,
      body: (
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
          {section.groups.map((group) => (
            <div key={group.id}>
              <h3 className="flex items-baseline gap-2 text-h4">
                {group.title}
                <span className="text-caption font-normal text-muted-foreground">
                  {m.forms_file_count({ count: group.documents.length })}
                </span>
              </h3>
              <ItemGroup variant="ruled" className="mt-3">
                {group.documents.map((document) => (
                  <FileRow key={document.id} title={document.title} url={document.url} format={document.format} />
                ))}
              </ItemGroup>
            </div>
          ))}
        </div>
      ),
    });
  }

  return (
    <>
      <PageHero
        id="office-title"
        crumbs={[
          ...(menuSection ? [{ label: names.name(menuSection), href: menuSection.path }] : []),
          { label: names.crumb(entry) },
        ]}
        title={content.title}
        lede={content.lede}
        drawing={officeDrawing("press")}
      >
        <ContactLines contact={content.contact} />
      </PageHero>

      {sections.map((section, index) => (
        <section
          key={section.id}
          id={`office-${section.id}`}
          aria-labelledby={`office-${section.id}-title`}
          className="scroll-mt-24 border-t bg-background"
        >
          <div className="mx-auto max-w-site px-gutter py-12 md:py-section">
            <RuledHeading id={`office-${section.id}-title`} number={index + 1} title={section.title} />
            <div className="mt-8">{section.body}</div>
          </div>
        </section>
      ))}

      {updatedAt && (
        <p className="mx-auto flex max-w-site flex-wrap items-center gap-2 border-t px-gutter py-8 text-body-sm text-muted-foreground">
          <ClockIcon aria-hidden className="size-4" />
          {m.department_updated()}
          <time dateTime={updatedAt.toISOString()} className="font-semibold text-foreground">
            {formatDate(updatedAt, { dateStyle: "long" })}
          </time>
        </p>
      )}
    </>
  );
}

/*===== About =====*/

/** What the press is and how a book gets published, with the head's card beside it. */
function About({ intro, head }: { intro: string | null; head: OfficePerson | null }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="grid content-start gap-6 lg:col-span-7">
        {paragraphs(intro ?? "").map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="text-body-lg">
            {paragraph}
          </p>
        ))}
      </div>
      {head && (
        <div className="lg:col-span-5">
          <PersonCard person={head} kicker={head.jobTitle ?? m.office_head()} />
        </div>
      )}
    </div>
  );
}
