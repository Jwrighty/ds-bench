import { useCallback, useEffect, useState } from "react";

export type Route = "members" | "billing";

export const ROUTE_PATHS: Record<Route, string> = {
  members: "/members",
  billing: "/billing",
};

/** Maps a pathname to a screen. Anything unrecognised falls back to Members. */
export function routeFromPath(pathname: string): Route {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (trimmed === ROUTE_PATHS.billing) return "billing";
  return "members";
}

/**
 * Minimal History API router. Keeps the screen in sync with the URL, pushes
 * an entry on navigation so the browser Back button works, and rewrites the
 * URL to its canonical form on first load (unknown paths become /members)
 * without adding a history entry.
 */
export function useRoute(): [Route, (to: Route) => void] {
  const [route, setRoute] = useState<Route>(() => {
    const initial = routeFromPath(window.location.pathname);
    const canonical = ROUTE_PATHS[initial];
    if (window.location.pathname !== canonical) {
      window.history.replaceState(null, "", canonical);
    }
    return initial;
  });

  useEffect(() => {
    const onPopState = () => setRoute(routeFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: Route) => {
    if (routeFromPath(window.location.pathname) !== to) {
      window.history.pushState(null, "", ROUTE_PATHS[to]);
    }
    setRoute(to);
  }, []);

  return [route, navigate];
}
