import { createFileRoute } from "@tanstack/react-router";

import { FormPage } from "#/components/shared/form-page/form-page";
import type { schema } from "#/content/consultation";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { pageMeta } from "#/lib/seo";
import { FORM_DRAWINGS } from "#/lib/university/drawings";
import { ConsultationForm } from "#/routes/apps/consultation/components/consultation-form";

/*===== Route =====*/
// The text around the form is the page's stored document (`src/content/consultation.ts`); its `<title>` and description are
// the registry's. The form itself, its fields, errors and receipt, stays with the form.

export const Route = createFileRoute("/_site-layout/consultation")({
  loader: ({ context }) => context.queryClient.ensureQueryData(pageContentQuery("consultation")),
  head: (args) => pageMeta({ args, ...pageText({ args, id: "consultation" }) }),
  component: ConsultationPage,
});

/*===== Page =====*/
function ConsultationPage() {
  const { content } = usePageContent<typeof schema>("consultation");
  const entry = page("consultation");
  const names = usePageNames();
  return (
    <FormPage
      id="consultation"
      crumb={names.crumb(entry)}
      kicker={content.kicker}
      title={content.title}
      lede={content.lede}
      steps={content.steps.map((step) => ({
        title: step.title,
        description: step.description,
      }))}
      privacy={content.privacy}
      drawing={FORM_DRAWINGS.consultation}
    >
      <ConsultationForm />
    </FormPage>
  );
}
