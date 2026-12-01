import { FlaskConicalIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { Badge } from "#/components/primitive/badge/badge";
import { buttonVariants } from "#/components/primitive/button/button.styles";
import { sectionNumber } from "#/components/shared/ruled-heading/ruled-heading";
import { SiteLink } from "#/components/shared/site-link/site-link";
import { usePageNames } from "#/lib/page-names";
import { departmentDrawings } from "#/lib/university/drawings";
import { DEPARTMENTS } from "#/lib/university/navigation";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";
import type { Lab } from "./content";

/*===== Lab Entry =====*/

/**
 * One lab as a line of the labs ledger: its number and name, what students do there, and its equipment as chips, in
 * columns from `lg` up so labs can be compared down the page; a lab without equipment gives its description the room.
 * Lab text is Persian on `/en` too.
 */
export function LabEntry({ lab, index }: { lab: Lab; index: number }) {
  return (
    <div className="grid gap-3 py-6 lg:grid-cols-12 lg:gap-10 lg:py-8">
      <div className="flex items-baseline gap-4 lg:col-span-4">
        <span aria-hidden className="w-7 shrink-0 text-kicker font-bold text-highlight-text">
          {sectionNumber(index + 1)}
        </span>
        <h3 className="min-w-0 grow text-h4">{lab.name}</h3>
      </div>
      {lab.description && (
        <p
          dir="auto"
          className={cn(
            "max-w-prose ps-11 text-body-sm text-muted-foreground lg:ps-0",
            lab.equipment.length > 0 ? "lg:col-span-4" : "lg:col-span-8",
          )}
        >
          {lab.description}
        </p>
      )}
      {lab.equipment.length > 0 && (
        <ul
          aria-label={m.labs_equipment()}
          className={cn(
            "flex flex-wrap content-start gap-1.5 ps-11 lg:col-span-4 lg:ps-0",
            !lab.description && "lg:col-start-9",
          )}
          dir="auto"
        >
          {lab.equipment.map((item, place) => (
            // Two equipment items could read the same; position in the list is stable.
            // oxlint-disable-next-line react/no-array-index-key
            <li key={place}>
              <Badge variant="outline" size="wrap">
                {item}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/*===== Other Labs =====*/

/** The way to the other departments' labs, each with its department's mark. */
export function OtherLabs({ slug, hasFiles }: { slug: string; hasFiles: boolean }) {
  const names = usePageNames();
  const others = DEPARTMENTS.filter((other) => other.id !== slug);
  return (
    <nav aria-labelledby="labs-others" className={hasFiles ? "mt-14 border-t pt-8" : undefined}>
      <h2 id="labs-others" className="text-kicker text-muted-foreground">
        {m.labs_others()}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {others.map((other) => {
          const mark = departmentDrawings(other.id)?.mark;
          return (
            <li key={other.id}>
              <SiteLink href={other.labHref} className={buttonVariants({ variant: "outline", size: "sm" })}>
                {mark ? (
                  <span
                    aria-hidden
                    data-icon="inline-start"
                    style={{ "--art": `url("${mark}")` } as CSSProperties}
                    className="block size-5 mask-art text-art-ink"
                  />
                ) : (
                  <FlaskConicalIcon data-icon="inline-start" />
                )}
                {names.name(other.page)}
              </SiteLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
