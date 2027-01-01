import { useCallback, useEffect, useState } from "react";

export type Route = "members" | "billing";

const DEFAULT_ROUTE: Route = "members";

/** Maps a pathname to a screen, or null when the path is not a known screen. */
function routeFromPath(pathname: string): Route | null {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/members") return "members";
  if (path === "/billing") return "billing";
  return null;
}

function currentRoute(): Route {
  return routeFromPath(window.location.pathname) ?? DEFAULT_ROUTE;
}

/**
 * Minimal History API router for two screens.
 *
 * - `/members` and `/billing` open their screens directly.
 * - Any other path is rewritten to `/members`.
 * - `navigate` pushes a history entry, so the browser Back button returns to
 *   the previous screen.
 */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(() => {
    if (routeFromPath(window.location.pathname) === null) {
      window.history.replaceState(null, "", `/${DEFAULT_ROUTE}`);
    }
    return currentRoute();
  });

  useEffect(() => {
    const onPopState = () => setRoute(currentRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: Route) => {
    if (routeFromPath(window.location.pathname) === next) return;
    window.history.pushState(null, "", `/${next}`);
    setRoute(next);
  }, []);

  return [route, navigate];
}
