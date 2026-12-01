import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ClockIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { z } from "zod";

import { ItemGroup } from "#/components/primitive/item/item";
import { FileRow } from "#/components/shared/file-row/file-row";
import { NoticeList } from "#/components/shared/notice-list/notice-list";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import { TextLink } from "#/components/shared/text-link/text-link";
import type { schema } from "#/content/office-graduate";
import type { PublicContent } from "#/lib/content/path";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { paragraphs } from "#/lib/content/text";
import { formatDate } from "#/lib/locale";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { absoluteUrl, jsonLd, pageMeta } from "#/lib/seo";
import { officeDrawing } from "#/lib/university/drawings";
import { NEWS_CATEGORIES } from "#/lib/university/feed";
import { cn } from "#/lib/utils";
import { orpc } from "#/orpc/client";
import type { FeedCategory } from "#/orpc/home-feed/constants";
import { m } from "#/paraglide/messages";
import { localizeHref } from "#/paraglide/runtime";
import { ContactLines } from "../_components/contact-lines";
import { PeopleRoster } from "../_components/person";
import { OfficeTools } from "../_components/tools";

const PAGE_ID = "office-graduate";

/** Whose notices the page shows: the archive's posts for graduate students. */
const NOTICE_CATEGORY: FeedCategory = "graduate";

type GraduateContent = PublicContent<z.infer<typeof schema>>;

/*===== Queries =====*/
const noticesQuery = () => orpc.homeFeed.latest.queryOptions({ input: { category: NOTICE_CATEGORY } });

/** Its files are the forms library's sections the document names. */
const filesQuery = (keys: string[]) => orpc.library.sections.queryOptions({ input: { keys } });

/*===== Route =====*/
// The page's text is its stored document (`src/content/office-graduate.ts`); its `<title>`, description and JSON-LD are
// the registry's.

export const Route = createFileRoute("/_site-layout/offices/graduate")({
  loader: async ({ context }) => {
    const [{ content }] = await Promise.all([
      context.queryClient.ensureQueryData(pageContentQuery(PAGE_ID)),
      context.queryClient.ensureQueryData(noticesQuery()),
    ]);
    await context.queryClient.ensureQueryData(filesQuery((content as GraduateContent).files));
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
  component: GraduatePage,
});

/*===== Page =====*/

type Section = { id: string; title: ReactNode; band?: boolean; body: ReactNode; action?: ReactNode };

/**
 * The graduate studies office as a ruled sheet: who it is and how to reach it, then numbered sections for its systems,
 * what it is, its notices with the rules a student must not miss beside them, its files and its staff. A section with
 * nothing in it is left out, and the numbers follow what is shown.
 */
function GraduatePage() {
  const { content, updatedAt } = usePageContent<typeof schema>(PAGE_ID);
  const { data: notices } = useSuspenseQuery(noticesQuery());
  const { data: files } = useSuspenseQuery(filesQuery(content.files));
  const entry = page(PAGE_ID);
  const names = usePageNames();
  const menuSection = entry.section && page(entry.section);
  const { tools, about, notes, people } = content;
  const showNotes = notes.items.length > 0;

  /*------ Sections ------*/
  // Built in order, then numbered, so the numbers never skip.
  const sections: Section[] = [];
  if (tools.systems.length > 0 || tools.links.length > 0) {
    sections.push({
      id: "tools",
      title: tools.title,
      body: <OfficeTools tools={tools} />,
    });
  }
  if (about.intro) {
    sections.push({
      id: "about",
      title: about.title,
      body: <About intro={about.intro} />,
    });
  }
  // The notes stand beside the notices; with no notices to show, they're a section of their own under their title.
  if (notices.length > 0) {
    sections.push({
      id: "notices",
      title: content.notices.title,
      band: true,
      action: <TextLink href={NEWS_CATEGORIES[NOTICE_CATEGORY].moreHref}>{m.home_notices_more_all()}</TextLink>,
      body: (
        <div className={cn("grid gap-10", showNotes && "lg:grid-cols-12")}>
          <div className="lg:col-span-7">
            <NoticeList items={notices} />
          </div>
          {showNotes && <Notes notes={notes.items} />}
        </div>
      ),
    });
  } else if (showNotes) {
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
  if (people.staff.length > 0) {
    sections.push({
      id: "people",
      title: people.title,
      body: <PeopleRoster people={people.staff} />,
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
        drawing={officeDrawing("graduate")}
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
            <RuledHeading
              id={`office-${section.id}-title`}
              number={index + 1}
              title={section.title}
              action={section.action}
            />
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

/** The intro, as paragraphs. */
function About({ intro }: { intro: string | null }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="grid content-start gap-6 lg:col-span-7">
        {paragraphs(intro ?? "").map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="text-body-lg">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}

/*===== Notes =====*/

/** Rules a student must not miss, as gold-edged callouts. */
function Notes({ notes }: { notes: string[] }) {
  return (
    <ul className="grid content-start gap-3 lg:col-span-5">
      {notes.map((note, index) => (
        // Two notes could read the same.
        // oxlint-disable-next-line react/no-array-index-key
        <li key={index} className="rounded-md border border-s-4 border-s-highlight bg-card p-4 text-body-sm">
          {note}
        </li>
      ))}
    </ul>
  );
}
