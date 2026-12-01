import { createFileRoute } from "@tanstack/react-router";

import { FormPage } from "#/components/shared/form-page/form-page";
import type { schema } from "#/content/track";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { pageMeta } from "#/lib/seo";
import { FORM_DRAWINGS } from "#/lib/university/drawings";
import { TrackLookup } from "#/routes/apps/track/components/track-lookup";

/*===== Route =====*/
// The text around the lookup is the page's stored document (`src/content/track.ts`); its `<title>` and description are
// the registry's. The lookup, its errors and what it shows stay with the page. The code is typed, never put in the
// address, so it isn't kept in a history or a server's log.

export const Route = createFileRoute("/_site-layout/track")({
  loader: ({ context }) => context.queryClient.ensureQueryData(pageContentQuery("track")),
  head: (args) => pageMeta({ args, ...pageText({ args, id: "track" }) }),
  component: TrackPage,
});

/*===== Page =====*/
function TrackPage() {
  const { content } = usePageContent<typeof schema>("track");
  const entry = page("track");
  const names = usePageNames();
  return (
    <FormPage
      id="track"
      crumb={names.crumb(entry)}
      kicker={content.kicker}
      title={content.title}
      lede={content.lede}
      steps={content.steps.map((step) => ({
        title: step.title,
        description: step.description,
      }))}
      privacy={content.privacy}
      drawing={FORM_DRAWINGS.feedback}
    >
      <TrackLookup />
    </FormPage>
  );
}
