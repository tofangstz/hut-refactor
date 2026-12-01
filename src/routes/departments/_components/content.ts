import type { z } from "zod";

import type { schema } from "#/content/department-ee";
import type { schema as labsSchema } from "#/content/department-ee-labs";
import type { PublicContent } from "#/lib/content/path";
import { ACADEMIC_RANKS } from "#/lib/university/academic";

/*===== Department Content Types =====*/
// Every department and labs document shares this shape (`src/content/department-<slug>.ts` and `department-<slug>-labs.ts`).

export type DepartmentContent = PublicContent<z.infer<typeof schema>>;

export type LabsContent = PublicContent<z.infer<typeof labsSchema>>;

export type Member = DepartmentContent["members"][number];

export type Field = DepartmentContent["fields"]["items"][number];

export type Track = Field["tracks"][number];

export type CurriculumRow = DepartmentContent["documents"]["items"][number];

export type Lab = LabsContent["labs"]["items"][number];

/** One of the department's people with a part on the labs page. */
export type LabMember = Member & { lab: NonNullable<Member["lab"]> };

/*===== People =====*/

/** Where a member's rank sorts; members without one come last. */
function rankIndex(member: Member): number {
  return member.rank ? ACADEMIC_RANKS.indexOf(member.rank) : ACADEMIC_RANKS.length;
}

/**
 * The department's people as the page shows them: the faculty highest rank first (the document's order within a rank),
 * the staff, and the head, who is one of the faculty.
 */
export function departmentPeople(content: DepartmentContent): {
  faculty: Member[];
  staff: Member[];
  head: Member | null;
} {
  return {
    faculty: content.members
      .filter((member) => member.kind === "faculty")
      .toSorted((a, b) => rankIndex(a) - rankIndex(b)),
    staff: content.members.filter((member) => member.kind === "staff"),
    head: content.members.find((member) => member.id === content.headId) ?? null,
  };
}

/** The people with a part on the labs page, in the department page's order. */
export function labPeople(content: DepartmentContent): { supervisors: LabMember[]; experts: LabMember[] } {
  const people = [
    ...content.members.filter((member) => member.kind === "faculty").toSorted((a, b) => rankIndex(a) - rankIndex(b)),
    ...content.members.filter((member) => member.kind === "staff"),
  ].filter((member): member is LabMember => member.lab !== null);
  return {
    supervisors: people.filter((member) => member.lab.role === "supervisor"),
    experts: people.filter((member) => member.lab.role === "expert"),
  };
}

/*===== Degrees =====*/
/**
 * Whether the department admits students to a degree of its own. One that doesn't (Basic Sciences) only teaches other
 * programmes' courses: its fields are subject areas, with no degree rows to show.
 */
export function admitsStudents(fields: Field[]): boolean {
  return fields.some((field) => field.tracks.length > 0);
}

/*===== Dates =====*/
/** An ISO date (`2006-09-23`) at midday UTC, so formatting it in any time zone keeps the day. */
export function isoToDate(value: string): Date {
  return new Date(`${value}T12:00:00Z`);
}
