import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ClockIcon } from "lucide-react";
import type { ReactNode } from "react";

import { ItemGroup } from "#/components/primitive/item/item";
import { FileRow } from "#/components/shared/file-row/file-row";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import type { schema } from "#/content/office-recruitment";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { paragraphs } from "#/lib/content/text";
import { formatDate, formatNumber } from "#/lib/locale";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { absoluteUrl, jsonLd, pageMeta } from "#/lib/seo";
import { officeDrawing } from "#/lib/university/drawings";
import { cn } from "#/lib/utils";
import { orpc } from "#/orpc/client";
import { m } from "#/paraglide/messages";
import { localizeHref } from "#/paraglide/runtime";
import { ContactLines } from "../_components/contact-lines";
import { type OfficePerson, PeopleRoster, PersonCard } from "../_components/person";

/*===== Document & Queries =====*/
const PAGE_ID = "office-recruitment";

/** Its files are the forms library's sections the document names. */
const filesQuery = (keys: string[]) => orpc.library.sections.queryOptions({ input: { keys } });

/*===== Route =====*/
// The page's text is its stored document (`src/content/office-recruitment.ts`); its `<title>`, description and JSON-LD
// are the registry's.

export const Route = createFileRoute("/_site-layout/offices/recruitment")({
  loader: async ({ context }) => {
    const { content } = await context.queryClient.ensureQueryData(pageContentQuery(PAGE_ID));
    await context.queryClient.ensureQueryData(filesQuery((content as { files: string[] }).files));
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
  component: RecruitmentPage,
});

/*===== Page =====*/

type Section = { id: string; title: ReactNode; band?: boolean; body: ReactNode };

/**
 * The faculty recruitment board as a ruled sheet: who it is and how to reach it, then numbered sections for what it is
 * and does (with its secretary beside that), how an application goes, its files and its staff. A section with nothing
 * in it is left out, and the numbers follow what is shown.
 */
function RecruitmentPage() {
  const { content, updatedAt } = usePageContent<typeof schema>(PAGE_ID);
  const { data: files } = useSuspenseQuery(filesQuery(content.files));
  const entry = page(PAGE_ID);
  const names = usePageNames();
  const menuSection = entry.section && page(entry.section);
  const { about, duties, head, notes, people } = content;
  const hasAbout = !!about.intro || duties.items.length > 0;

  /*------ Sections ------*/
  // Built in order, then numbered, so the numbers never skip.
  const sections: Section[] = [];
  if (hasAbout) {
    sections.push({
      id: "about",
      title: about.title,
      body: <About intro={about.intro} duties={duties} head={head} />,
    });
  }
  // The board has no notices to stand beside, so the notes are a section of their own.
  if (notes.items.length > 0) {
    sections.push({
      id: "notes",
      title: notes.title,
      band: true,
      body: <Notes notes={notes.items} />,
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
  // The head is beside the intro when there is one; otherwise first among the staff.
  const roster: OfficePerson[] = [...(head && !hasAbout ? [head] : []), ...people.staff];
  if (roster.length > 0) {
    sections.push({
      id: "people",
      title: people.title,
      body: <PeopleRoster people={roster} />,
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
        drawing={officeDrawing("recruitment")}
      >
        <ContactLines contact={content.contact} />
      </PageHero>

      {sections.map((section, index) => (
        <section
          key={section.id}
          id={`office-${section.id}`}
          aria-labelledby={`office-${section.id}-title`}
          className={cn("scroll-mt-24 border-t", section.band ? "bg-background-alt" : "bg-background")}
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

/** The intro and the numbered duties, with the head's card beside them. */
function About({
  intro,
  duties,
  head,
}: {
  intro: string | null;
  duties: { title: string; items: string[] };
  head: OfficePerson | null;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="grid content-start gap-6 lg:col-span-7">
        {paragraphs(intro ?? "").map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="text-body-lg">
            {paragraph}
          </p>
        ))}
        {duties.items.length > 0 && (
          <div>
            <h3 className="text-h4">{duties.title}</h3>
            <ol className="mt-3">
              {duties.items.map((duty, index) => (
                // oxlint-disable-next-line react/no-array-index-key
                <li key={index} className="flex gap-4 border-b py-3">
                  <span aria-hidden className="w-6 shrink-0 text-body-sm font-bold text-highlight-text">
                    {formatNumber(index + 1)}
                  </span>
                  <span className="min-w-0 grow">{duty}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      {head && (
        <div className="lg:col-span-5">
          <PersonCard person={head} kicker={head.jobTitle ?? m.office_head()} />
        </div>
      )}
    </div>
  );
}

/*===== Notes =====*/

/** What an applicant must know, as gold-edged callouts. */
function Notes({ notes }: { notes: string[] }) {
  return (
    <ul className="grid content-start gap-3 lg:col-span-5">
      {notes.map((note, index) => (
        // oxlint-disable-next-line react/no-array-index-key
        <li key={index} className="rounded-md border border-s-4 border-s-highlight bg-card p-4 text-body-sm">
          {note}
        </li>
      ))}
    </ul>
  );
}
