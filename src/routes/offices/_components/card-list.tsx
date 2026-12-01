import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "#/components/primitive/item/item";
import { hostOf, LinkRow } from "#/components/shared/link-row/link-row";
import { formatNumber } from "#/lib/locale";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

/*===== Types =====*/

export type OfficeCardList = {
  id: string;
  items: {
    id: string;
    title: string;
    text: string | null;
    href: string | null;
  }[];
};

/*===== Card List =====*/

/**
 * One of an office's lists. A list whose every entry leads somewhere (the offices under it) is a list of link rows that
 * stand on cards on a wide screen; otherwise a numbered index of ruled rows, a link row only where an entry has a page.
 * Names alone are short enough for three columns.
 */
export function CardList({ list }: { list: OfficeCardList }) {
  const namesOnly = list.items.every((item) => !item.text);
  const allLinks = list.items.every((item) => item.href);

  return (
    <ItemGroup
      variant={allLinks ? "strips" : namesOnly ? "index-wide" : "index"}
      className={cn(allLinks && namesOnly && "lg:grid-cols-3")}
    >
      {list.items.map((item, index) =>
        item.href ? (
          <LinkRow
            key={item.id}
            href={item.href}
            title={item.title}
            description={item.text}
            number={index + 1}
            // An entry that leads off this site is its own page on the office's old site.
            action={hostOf(item.href) ? m.office_list_details() : undefined}
          />
        ) : (
          <li key={item.id}>
            <Item className="h-full">
              <ItemMedia variant="number">{formatNumber(index + 1)}</ItemMedia>
              <ItemContent>
                <ItemTitle>{item.title}</ItemTitle>
                {item.text && (
                  <ItemDescription>
                    <bdi>{item.text}</bdi>
                  </ItemDescription>
                )}
              </ItemContent>
            </Item>
          </li>
        ),
      )}
    </ItemGroup>
  );
}
