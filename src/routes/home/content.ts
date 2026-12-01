import type { schema } from "#/content/home";
import { usePageContent } from "#/lib/content/query";

/*===== Home Content =====*/
// The home page's own text is its stored document (`src/content/home.ts`); everything it lists comes from the home feed
// (`homeFeed.get`), which mirrors hut.ac.ir's homepage until the cutover. Images are in public/images/home/.

/** The home page's document, in the visitor's language. */
export function useHomeContent() {
  return usePageContent<typeof schema>("home").content;
}
