import { useCallback, useEffect, useState } from "react";

export type Route = "members" | "billing";

/** The canonical address of each screen. */
export const PATHS: Record<Route, string> = {
  members: "/members",
  billing: "/billing",
};

const DEFAULT_ROUTE: Route = "members";

/** Returns the screen for a pathname, or null if it isn't one of ours. */
function routeFromPathname(pathname: string): Route | null {
  const trimmed = pathname.replace(/\/+$/, "");
  if (trimmed === PATHS.members) return "members";
  if (trimmed === PATHS.billing) return "billing";
  return null;
}

/**
 * Reads the current location and makes sure the address bar shows the
 * canonical path for the screen. Unknown addresses (including "/") are
 * replaced with /members, so Back never lands on them.
 */
function syncFromLocation(): Route {
  const route = routeFromPathname(window.location.pathname) ?? DEFAULT_ROUTE;
  if (window.location.pathname !== PATHS[route]) {
    window.history.replaceState(
      window.history.state,
      "",
      PATHS[route] + window.location.search + window.location.hash,
    );
  }
  return route;
}

/**
 * Minimal router: the current screen plus a `navigate` function that pushes
 * a history entry. Browser Back/Forward update the screen via `popstate`.
 */
export function useRoute(): [Route, (next: Route) => void] {
  const [route, setRoute] = useState<Route>(
    () => routeFromPathname(window.location.pathname) ?? DEFAULT_ROUTE,
  );

  useEffect(() => {
    setRoute(syncFromLocation());
    const onPopState = () => setRoute(syncFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: Route) => {
    if (window.location.pathname !== PATHS[next]) {
      window.history.pushState(null, "", PATHS[next]);
    }
    setRoute(next);
  }, []);

  return [route, navigate];
}
