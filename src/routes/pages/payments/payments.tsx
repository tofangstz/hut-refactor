import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import {
  BedDoubleIcon,
  BookOpenIcon,
  CoinsIcon,
  DumbbellIcon,
  FileSearchIcon,
  FlaskConicalIcon,
  KeyRoundIcon,
  LibraryBigIcon,
  type LucideIcon,
  PartyPopperIcon,
  RecycleIcon,
  SparklesIcon,
} from "lucide-react";
import { useCallback } from "react";

import { LinkHub } from "#/components/shared/link-hub/link-hub";
import type { PAYMENT_ICONS, schema } from "#/content/payments";
import { pageContentQuery, usePageContent } from "#/lib/content/query";
import { pageText, usePageNames } from "#/lib/page-names";
import { page } from "#/lib/pages";
import { pageMeta } from "#/lib/seo";
import { listSearchDefaults, listSearchSchema } from "#/lib/search-params";
import { PAGE_DRAWINGS } from "#/lib/university/drawings";
import { m } from "#/paraglide/messages";

/*===== Route =====*/
// The page's text and gateways are its stored document (`src/content/payments.ts`); its `<title>` and description are
// the registry's, so editing the heading here leaves search alone.

export const Route = createFileRoute("/_site-layout/payments")({
  validateSearch: listSearchSchema,
  search: { middlewares: [stripSearchParams(listSearchDefaults)] },
  loader: ({ context }) => context.queryClient.ensureQueryData(pageContentQuery("payments")),
  head: (args) => pageMeta({ args, ...pageText({ args, id: "payments" }) }),
  component: PaymentsPage,
});

/*===== Icons =====*/
const ICONS: Record<(typeof PAYMENT_ICONS)[number], LucideIcon> = {
  "bed-double": BedDoubleIcon,
  "library-big": LibraryBigIcon,
  "book-open": BookOpenIcon,
  dumbbell: DumbbellIcon,
  "flask-conical": FlaskConicalIcon,
  "file-search": FileSearchIcon,
  "party-popper": PartyPopperIcon,
  "key-round": KeyRoundIcon,
  sparkles: SparklesIcon,
  recycle: RecycleIcon,
  coins: CoinsIcon,
};

/*===== Page =====*/

/** The payment gateways, grouped by who pays, so a person picks the right payment ID before paying. */
function PaymentsPage() {
  const { content } = usePageContent<typeof schema>("payments");
  const entry = page("payments");
  const names = usePageNames();
  const { q, group } = Route.useSearch();
  const navigate = Route.useNavigate();

  // Filters, not new pages: no history entry and no jump to the top.
  const changeGroup = useCallback(
    (next: string) =>
      void navigate({ search: (prev) => ({ ...prev, group: next }), replace: true, resetScroll: false }),
    [navigate],
  );
  const changeQuery = useCallback(
    (next: string) => void navigate({ search: (prev) => ({ ...prev, q: next }), replace: true, resetScroll: false }),
    [navigate],
  );

  return (
    <LinkHub
      id="payments"
      crumbs={[{ label: m.nav_systems(), href: "/services" }, { label: names.crumb(entry) }]}
      title={content.title}
      lede={content.lede}
      drawing={PAGE_DRAWINGS.hub}
      searchLabel={m.payments_search_label()}
      searchPlaceholder={m.payments_search_placeholder()}
      groups={content.groups.map((paymentGroup) => ({
        id: paymentGroup.id,
        title: paymentGroup.title,
        summary: paymentGroup.summary,
        items: paymentGroup.items.map((payment) => ({
          id: payment.id,
          href: payment.href,
          title: payment.title,
          description: payment.description,
          icon: ICONS[payment.icon],
          keywords: payment.keywords,
        })),
      }))}
      group={group}
      query={q}
      onGroupChange={changeGroup}
      onQueryChange={changeQuery}
    />
  );
}
