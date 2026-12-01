import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, PrinterIcon } from "lucide-react";
import type { ReactNode } from "react";

import { formatPhone } from "#/lib/university/phone";
import { m } from "#/paraglide/messages";

/*===== Types =====*/

export type OfficeContact = {
  phone?: string | null;
  fax?: string | null;
  email?: string | null;
  place?: string | null;
  hours?: string | null;
};

/*===== Contact Lines =====*/

/** How to reach an office, as icon lines under its title: phone, fax, email, where it is and when. */
export function ContactLines({ contact }: { contact: OfficeContact }) {
  const lines = [
    contact.phone && {
      icon: PhoneIcon,
      label: m.department_phone(),
      value: (
        <a href={`tel:${contact.phone}`} dir="ltr" className="hover:underline">
          {formatPhone(contact.phone)}
        </a>
      ),
    },
    contact.fax && {
      icon: PrinterIcon,
      label: m.office_fax(),
      value: <span dir="ltr">{formatPhone(contact.fax)}</span>,
    },
    contact.email && {
      icon: MailIcon,
      label: m.office_email_label(),
      value: (
        <a href={`mailto:${contact.email}`} dir="ltr" className="hover:underline">
          {contact.email}
        </a>
      ),
    },
    contact.place && {
      icon: MapPinIcon,
      label: m.office_place(),
      value: contact.place,
    },
    contact.hours && {
      icon: ClockIcon,
      label: m.office_hours(),
      value: contact.hours,
    },
  ].filter(Boolean) as { icon: typeof PhoneIcon; label: string; value: ReactNode }[];

  if (lines.length === 0) return null;
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {lines.map((line) => (
        <div key={line.label} className="flex items-start gap-3">
          <line.icon aria-hidden className="mt-1 size-4.5 shrink-0 text-brand-text" />
          <div>
            <dt className="text-caption text-muted-foreground">{line.label}</dt>
            <dd className="text-body font-semibold text-heading">{line.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
