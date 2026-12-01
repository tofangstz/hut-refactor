import type { z } from "zod";

import type { schema } from "#/content/office-press";
import type { PublicContent } from "#/lib/content/path";

/*===== The Press's Document =====*/

export const PAGE_ID = "office-press";

export type PressContent = PublicContent<z.infer<typeof schema>>;

export type Shelf = PressContent["shelves"][number];
