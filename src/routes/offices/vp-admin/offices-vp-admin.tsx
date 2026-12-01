import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ClockIcon } from "lucide-react";
import type { ReactNode } from "react";

import { NoticeList } from "#/components/shared/notice-list/notice-list";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import { TextLink } from "#/components/shared/text-link/text-link";
import type { schema } from "#/content/office-vp-admin";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { paragraphs } from "#/lib/content/text";
import { formatDate, formatNumber } from "#/lib/locale";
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
import { type OfficePerson, PeopleRoster, PersonCard } from "../_components/person";
import { OfficeTools } from "../_components/tools";

/*===== Document & Queries =====*/
const PAGE_ID = "office-vp-admin";
const NOTICE_CATEGORY: FeedCategory = "university";
const noticesQuery = () => orpc.homeFeed.latest.queryOptions({ input: { category: NOTICE_CATEGORY } });

/*===== Route =====*/
// The page's text is its stored document (`src/content/office-vp-admin.ts`); its `<title>`, description and JSON-LD
// are the registry's.

export const Route = createFileRoute("/_site-layout/offices/vp-admin")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(pageContentQuery(PAGE_ID)),
      context.queryClient.ensureQueryData(noticesQuery()),
    ]),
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
  component: OfficePage,
});

/*===== Page =====*/

type Section = { id: string; title: ReactNode; band?: boolean; body: ReactNode; action?: ReactNode };

/**
 * The Vice-Presidency for Administration and Finance page as a ruled sheet: who it is and how to reach it, then
 * numbered sections for its systems and links, what it is and does with its head beside that, its notices and its
 * people. A section with nothing in it is left out, and the numbers follow what is shown.
 */
function OfficePage() {
  const { content, updatedAt } = usePageContent<typeof schema>(PAGE_ID);
  const { data: notices } = useSuspenseQuery(noticesQuery());
  const entry = page(PAGE_ID);
  const names = usePageNames();
  const menuSection = entry.section && page(entry.section);
  const { tools, about, duties, head, people } = content;
  const hasAbout = !!about.intro || duties.items.length > 0;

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
  if (hasAbout) {
    sections.push({
      id: "about",
      title: about.title,
      body: <About intro={about.intro} duties={duties} head={head} />,
    });
  }
  if (notices.length > 0) {
    sections.push({
      id: "notices",
      title: content.notices.title,
      band: true,
      action: <TextLink href={NEWS_CATEGORIES[NOTICE_CATEGORY].moreHref}>{m.home_notices_more_all()}</TextLink>,
      body: (
        <div className="grid gap-10">
          <div className="lg:col-span-7">
            <NoticeList items={notices} />
          </div>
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
        drawing={officeDrawing("vp-admin")}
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
