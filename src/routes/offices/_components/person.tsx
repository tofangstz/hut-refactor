import { FileUserIcon, type LucideIcon, MailIcon, PhoneIcon, UserIcon } from "lucide-react";

import { buttonVariants } from "#/components/primitive/button/button.styles";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardKicker,
  CardMedia,
  CardTitle,
} from "#/components/primitive/card/card";
import { ItemGroup } from "#/components/primitive/item/item";
import { MediaImage } from "#/components/shared/media-image/media-image";
import { SiteLink } from "#/components/shared/site-link/site-link";
import type { AcademicRank, Honorific } from "#/lib/university/academic";
import { personName, RANK_LABELS } from "#/lib/university/people";
import { formatDigits } from "#/lib/university/phone";
import { cn } from "#/lib/utils";
import type { Media } from "#/orpc/media/contract";
import { m } from "#/paraglide/messages";

/*===== Types =====*/

export type OfficePerson = {
  id: string;
  honorific: Honorific | null;
  name: string;
  jobTitle?: string | null;
  rank: AcademicRank | null;
  degree: string | null;
  phone: string | null;
  email: string | null;
  resumeUrl: string | null;
  photo: Media | null;
  /** Years in office, for former presidents (`1398-1400`). */
  term?: string | null;
};

type Contact = { href: string; label: string; icon: LucideIcon };

/*===== Person Lines =====*/

/** «1398-1400» as the page shows it: «۱۳۹۸–۱۴۰۰» in Persian. */
function formatTerm(term: string): string {
  return formatDigits(term.replace("-", "–"));
}

/** What a card or a row says about someone: their name, role line, detail line and the ways to reach them. */
function personLines(person: OfficePerson, kicker?: string) {
  const name = personName(person);
  const contacts: Contact[] = [
    ...(person.phone ? [{ href: `tel:${person.phone}`, label: m.office_call({ name }), icon: PhoneIcon }] : []),
    ...(person.email ? [{ href: `mailto:${person.email}`, label: m.office_email({ name }), icon: MailIcon }] : []),
    ...(person.resumeUrl ? [{ href: person.resumeUrl, label: m.office_resume({ name }), icon: FileUserIcon }] : []),
  ];
  const rank = person.rank ? RANK_LABELS[person.rank]() : undefined;
  // A former president is placed by their years: the term heads the row, then rank and degree under the name.
  if (person.term) {
    const detail = [rank, person.degree].filter(Boolean).join(" · ");
    return { name, contacts, role: kicker ?? formatTerm(person.term), detail };
  }
  const role = kicker ?? person.jobTitle ?? rank;
  return { name, contacts, role, detail: person.degree };
}

/** A person's photo, or a figure when there is none; size the frame. */
function Photo({ person, className }: { person: OfficePerson; className?: string }) {
  return person.photo ? (
    <MediaImage media={person.photo} variant="thumb" alt="" className={cn("object-top", className)} />
  ) : (
    <span className={cn("grid place-items-center bg-muted text-muted-foreground", className)}>
      <UserIcon aria-hidden className="size-7" />
    </span>
  );
}

/*===== Person Card =====*/

/**
 * The head beside the intro and duties, as a compact card: photo, role, name, degree, then a round button for each way
 * to reach them. `kicker` replaces the role line.
 */
export function PersonCard({ person, kicker }: { person: OfficePerson; kicker?: string }) {
  const { name, contacts, role, detail } = personLines(person, kicker);

  return (
    <Card size="sm" orientation="horizontal" className="h-full flex-row">
      <CardMedia className="w-24 shrink-0">
        <Photo person={person} className="size-full" />
      </CardMedia>
      <CardBody>
        <CardHeader>
          {role && (
            <CardKicker>
              <span>{role}</span>
            </CardKicker>
          )}
          <CardTitle>
            <h3>{name}</h3>
          </CardTitle>
          {detail && <CardDescription>{detail}</CardDescription>}
        </CardHeader>
        {contacts.length > 0 && (
          <CardFooter className="justify-start">
            <ContactButtons contacts={contacts} variant="outline" />
          </CardFooter>
        )}
      </CardBody>
    </Card>
  );
}

/*===== People Roster =====*/

/**
 * The staff (and the head, when there's no intro to stand beside), or the former presidents, as a roster: ruled rows in
 * columns, each a small portrait, the role or years over the name, the degree, and quiet buttons to call, write or read
 * a résumé.
 */
export function PeopleRoster({ people, ordered = false }: { people: OfficePerson[]; ordered?: boolean }) {
  return (
    <ItemGroup variant="index-wide" ordered={ordered}>
      {people.map((person) => (
        <li key={person.id}>
          <PersonRow person={person} />
        </li>
      ))}
    </ItemGroup>
  );
}

function PersonRow({ person }: { person: OfficePerson }) {
  const { name, contacts, role, detail } = personLines(person);

  return (
    <div className="flex h-full items-start gap-4 py-5">
      <div className="relative shrink-0">
        <Photo person={person} className="block aspect-portrait w-16 overflow-hidden rounded-sm" />
      </div>
      <div className="grid min-w-0 flex-1 gap-0.5">
        {role && <p className="text-caption font-bold text-brand-text">{role}</p>}
        <h3 className="text-title text-heading">{name}</h3>
        {detail && <p className="text-caption text-muted-foreground">{detail}</p>}
        {contacts.length > 0 && (
          <div className="-ms-2 mt-1 flex">
            <ContactButtons contacts={contacts} variant="ghost" />
          </div>
        )}
      </div>
    </div>
  );
}

/*===== Contacts =====*/

function ContactButtons({ contacts, variant }: { contacts: Contact[]; variant: "outline" | "ghost" }) {
  return contacts.map((contact) => (
    <SiteLink
      key={contact.href}
      href={contact.href}
      title={contact.label}
      className={buttonVariants({ variant, size: "icon-sm" })}
    >
      <contact.icon aria-hidden className="size-4" />
      <span className="sr-only">{contact.label}</span>
    </SiteLink>
  ));
}
