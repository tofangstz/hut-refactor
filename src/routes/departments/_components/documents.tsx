import { ChevronDownIcon, DownloadIcon } from "lucide-react";

import { Button } from "#/components/primitive/button/button";
import { buttonVariants } from "#/components/primitive/button/button.styles";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/primitive/collapsible/collapsible";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "#/components/primitive/item/item";
import { RuledHeading } from "#/components/shared/ruled-heading/ruled-heading";
import { SiteLink } from "#/components/shared/site-link/site-link";
import type { Degree } from "#/lib/university/academic";
import { m } from "#/paraglide/messages";
import type { CurriculumRow as Row, DepartmentContent, Track } from "./content";

type CurriculumFile = Row["files"][number];

/*===== Documents =====*/

/**
 * The curriculum per degree, older editions folded away. Every row is the same: a title, a note and any number of files,
 * whether it's a specialisation or a row of its own.
 */
export function Documents({ content }: { content: DepartmentContent }) {
  const documents = content.documents.items;
  const tracks = content.fields.items.flatMap((field) => field.tracks);
  const hasContent = [...documents, ...tracks].some((row) => row.files.length > 0);
  if (!hasContent) return null;

  return (
    <section
      id="department-documents"
      aria-labelledby="department-documents-title"
      className="mx-auto max-w-site scroll-mt-6 px-gutter py-section"
    >
      <RuledHeading id="department-documents-title" number={5} title={content.documents.title} />

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        {(["bsc", "msc"] as const).map((degree) => (
          <DegreeFiles
            key={degree}
            degree={degree}
            documents={documents.filter((document) => document.degree === degree)}
            tracks={tracks.filter((track) => track.degree === degree)}
          />
        ))}
      </div>
    </section>
  );
}

/*===== Degree Files =====*/

const DEGREE_TITLES = { bsc: m.department_degree_bsc, msc: m.department_degree_msc };

/** Only rows with a file are shown: a row without one has nothing to give. */
const hasFiles = (row: { files: unknown[] }) => row.files.length > 0;

/** One degree's column; nothing when no row has a file. */
function DegreeFiles({ degree, documents, tracks }: { degree: Degree; documents: Row[]; tracks: Track[] }) {
  const current = documents.filter((document) => !document.archived && hasFiles(document));
  const archived = documents.filter((document) => document.archived && hasFiles(document));
  const shownTracks = tracks.filter((track) => hasFiles(track));
  if (current.length === 0 && archived.length === 0 && shownTracks.length === 0) return null;

  return (
    <div>
      <h3 className="text-h4">{DEGREE_TITLES[degree]()}</h3>
      <ItemGroup variant="ruled" className="mt-4">
        {current.map((document) => (
          <CurriculumRow key={document.id} title={document.title} note={document.note} files={document.files} />
        ))}
        {shownTracks.map((track) => (
          <CurriculumRow key={track.id} title={track.name} note={track.note} files={track.files} />
        ))}
      </ItemGroup>

      {archived.length > 0 && (
        <Collapsible className="mt-3">
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
            {m.department_documents_archived({ count: archived.length })}
            <ChevronDownIcon
              data-icon="inline-end"
              className="transition-transform duration-200 group-data-panel-open/button:rotate-180 motion-reduce:transition-none"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ItemGroup variant="ruled" className="mt-3">
              {archived.map((document) => (
                <CurriculumRow key={document.id} title={document.title} note={document.note} files={document.files} />
              ))}
            </ItemGroup>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}

/*===== Curriculum Row =====*/

function CurriculumRow({ title, note, files }: { title: string; note: string | null; files: CurriculumFile[] }) {
  return (
    <li>
      <Item className="flex-wrap">
        {/* Its own width to start from: with none, the title would be squeezed behind the files instead of them wrapping. */}
        <ItemContent className="basis-48">
          <ItemTitle>{title}</ItemTitle>
          {note && <ItemDescription>{note}</ItemDescription>}
        </ItemContent>
        <ItemActions className="max-w-full flex-wrap">
          {files.map((file) => (
            <SiteLink
              key={file.url}
              href={file.url}
              aria-label={m.department_file_label({ row: title, file: file.title })}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <DownloadIcon data-icon="inline-start" />
              {file.title}
              <span dir="ltr" className="text-xs text-muted-foreground">
                {file.format.toUpperCase()}
              </span>
            </SiteLink>
          ))}
        </ItemActions>
      </Item>
    </li>
  );
}
