import { useCallback, useEffect, useState } from "react";

export type Page = "members" | "billing";

const pageHrefs: Record<Page, string> = {
  members: "/members",
  billing: "/billing",
};

const defaultPage: Page = "members";

/** Returns the page for a pathname, or null if the path is not a known page. */
function pageFromPathname(pathname: string): Page | null {
  const normalised = pathname.replace(/\/+$/, "");
  if (normalised === pageHrefs.members) return "members";
  if (normalised === pageHrefs.billing) return "billing";
  return null;
}

export function hrefFor(page: Page): string {
  return pageHrefs[page];
}

/**
 * Minimal History API router for two pages.
 *
 * - Unknown paths (including "/") resolve to Members and are rewritten to
 *   "/members" with replaceState, so they don't add a history entry.
 * - `go` uses pushState, so the browser Back button returns to the previous page.
 */
export function useRoute() {
  const [page, setPage] = useState<Page>(
    () => pageFromPathname(window.location.pathname) ?? defaultPage,
  );

  // Make the address bar match the page that is shown.
  const canonicalise = useCallback((): Page => {
    const resolved = pageFromPathname(window.location.pathname) ?? defaultPage;
    if (window.location.pathname !== hrefFor(resolved)) {
      window.history.replaceState(null, "", hrefFor(resolved));
    }
    return resolved;
  }, []);

  useEffect(() => {
    setPage(canonicalise());

    const onPopState = () => setPage(canonicalise());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [canonicalise]);

  const go = useCallback((next: Page) => {
    if (window.location.pathname !== hrefFor(next)) {
      window.history.pushState(null, "", hrefFor(next));
    }
    setPage(next);
  }, []);

  return { page, go };
}
