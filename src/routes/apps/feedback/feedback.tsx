import { createFileRoute } from "@tanstack/react-router";

import { FormPage } from "#/components/shared/form-page/form-page";
import type { schema } from "#/content/feedback";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { pageMeta } from "#/lib/seo";
import { FORM_DRAWINGS } from "#/lib/university/drawings";
import { FeedbackForm } from "#/routes/apps/feedback/components/feedback-form";

/*===== Route =====*/
// The text around the form is the page's stored document (`src/content/feedback.ts`); its `<title>` and description are
// the registry's. The form itself, its fields, errors and receipt, stays with the form.

export const Route = createFileRoute("/_site-layout/feedback")({
  loader: ({ context }) => context.queryClient.ensureQueryData(pageContentQuery("feedback")),
  head: (args) => pageMeta({ args, ...pageText({ args, id: "feedback" }) }),
  component: FeedbackPage,
});

/*===== Page =====*/
function FeedbackPage() {
  const { content } = usePageContent<typeof schema>("feedback");
  const entry = page("feedback");
  const names = usePageNames();
  return (
    <FormPage
      id="feedback"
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
      <FeedbackForm />
    </FormPage>
  );
}
