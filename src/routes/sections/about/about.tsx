import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ItemGroup } from "#/components/primitive/item/item";
import { LinkRow } from "#/components/shared/link-row/link-row";
import { NoticeList } from "#/components/shared/notice-list/notice-list";
import { PageHero } from "#/components/shared/page-hero/page-hero";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import { RuledLinks } from "#/components/shared/ruled-links/ruled-links";
import { TextLink } from "#/components/shared/text-link/text-link";
import type { schema } from "#/content/about";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { pageMeta } from "#/lib/seo";
import { NAV_DRAWINGS } from "#/lib/university/drawings";
import { newestItems } from "#/lib/university/feed";
import { orpc } from "#/orpc/client";
import { m } from "#/paraglide/messages";

/*===== Queries =====*/
// The news is the home feed's, already cached when the visitor comes from the home page.
const homeFeedQuery = () => orpc.homeFeed.get.queryOptions();

/*===== Route =====*/
// The page's text and links are its stored document (`src/content/about.ts`); its `<title>` and description are the
// registry's, so editing the heading here leaves search alone.

export const Route = createFileRoute("/_site-layout/about")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(pageContentQuery("about")),
      context.queryClient.ensureQueryData(homeFeedQuery()),
    ]),
  head: (args) => pageMeta({ args, ...pageText({ args, id: "about" }) }),
  component: AboutPage,
});

/*===== Constants =====*/
const NEWS_COUNT = 6;
const NEWS_HREF = "/news?kind=news";

/*===== Page =====*/

/** The university in brief: where most visitors go first, its leaders and how to reach it, beside its latest news. */
function AboutPage() {
  const { content } = usePageContent<typeof schema>("about");
  const { data: feed } = useSuspenseQuery(homeFeedQuery());
  const entry = page("about");
  const names = usePageNames();
  const news = newestItems({ lists: [feed.news], count: NEWS_COUNT });
  const titleId = "section-about-title";

  return (
    <>
      <PageHero
        id={titleId}
        crumbs={[{ label: names.crumb(entry) }]}
        title={content.title}
        lede={content.lede}
        drawing={NAV_DRAWINGS.about}
      />

      {/*===== Lead =====*/}
      <section aria-labelledby={`${titleId}-lead`} className="mx-auto max-w-site px-gutter pb-section">
        <RuledHeading id={`${titleId}-lead`} number={1} title={content.lead.title} />
        <div className="mt-8">
          <ItemGroup variant="strips" className="lg:grid-cols-3">
            {content.lead.links.map((link, index) => (
              <LinkRow key={link.id} href={link.href} title={link.title} number={index + 1} />
            ))}
          </ItemGroup>
        </div>
      </section>

      {/*===== Links and News =====*/}
      <section aria-label={m.nav_about_summary()} className="border-t bg-background-alt">
        <div className="mx-auto grid max-w-site gap-14 px-gutter py-section lg:grid-cols-12 lg:gap-12">
          <div className="grid content-start gap-12 lg:col-span-7">
            {content.groups.map((group, index) => (
              <div key={group.id}>
                <RuledHeading id={`${titleId}-group-${index}`} number={index + 2} title={group.title} />
                <RuledLinks
                  links={group.links.map((link) => ({
                    id: link.id,
                    href: link.href,
                    title: link.title,
                  }))}
                />
              </div>
            ))}
          </div>

          <div className="grid content-start gap-10 lg:col-span-5">
            <div>
              <RuledHeading id={`${titleId}-notices`} number={content.groups.length + 2} title={content.newsTitle} />
              <div className="mt-6">
                {news.length > 0 ? (
                  <NoticeList items={news} />
                ) : (
                  <p className="text-muted-foreground">{m.section_notices_empty()}</p>
                )}
              </div>
              <TextLink href={NEWS_HREF} className="mt-5">
                {m.home_news_more()}
              </TextLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
