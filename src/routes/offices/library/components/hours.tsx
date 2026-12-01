import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/primitive/table/table";
import type { LibraryContent } from "../content";

/*===== Opening Hours =====*/

/** The library's opening hours, a table per half of the year, side by side when wide. */
export function HoursTables({ tables }: { tables: LibraryContent["hours"]["tables"] }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {tables.map((table) => (
        <Table key={table.id}>
          <TableCaption>{table.title}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{table.corner}</TableHead>
              {table.columns.map((column, index) => (
                // Two columns could read the same.
                // oxlint-disable-next-line react/no-array-index-key
                <TableHead key={index} scope="col">
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.rows.map((row) => (
              <TableRow key={row.id}>
                <TableHead scope="row">{row.label}</TableHead>
                {/* Cells repeat («تعطیل»), so each is keyed by its column. */}
                {row.cells.map((cell, index) => (
                  // oxlint-disable-next-line react/no-array-index-key
                  <TableCell key={index}>{cell}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  );
}
