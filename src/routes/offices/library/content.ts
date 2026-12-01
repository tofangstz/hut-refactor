import type { z } from "zod";

import type { schema } from "#/content/office-library";
import type { PublicContent } from "#/lib/content/path";

/*===== The Library's Document =====*/

export const PAGE_ID = "office-library";

export type LibraryContent = PublicContent<z.infer<typeof schema>>;
