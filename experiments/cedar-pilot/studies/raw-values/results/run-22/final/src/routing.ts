import { useCallback, useEffect, useState } from "react";

export type Route = "members" | "billing";

export const DEFAULT_ROUTE: Route = "members";

/** Maps a pathname to a known route, or null for anything else. */
export function routeFromPath(pathname: string): Route | null {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/members") return "members";
  if (path === "/billing") return "billing";
  return null;
}

export function pathForRoute(route: Route): string {
  return `/${route}`;
}

/**
 * Minimal history-backed router. Each route has its own URL, navigation
 * pushes a history entry (so the browser Back button works), and unknown
 * paths are replaced with the default route.
 */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(
    () => routeFromPath(window.location.pathname) ?? DEFAULT_ROUTE,
  );

  // Keep the address bar canonical (e.g. "/", "/nope" -> "/members").
  // replaceState, not pushState, so Back does not bounce between URLs.
  useEffect(() => {
    const canonical = pathForRoute(route);
    if (window.location.pathname !== canonical) {
      window.history.replaceState(null, "", canonical);
    }
  }, [route]);

  // Back/Forward: sync the screen to the URL that was restored.
  useEffect(() => {
    const onPopState = () => {
      setRoute(routeFromPath(window.location.pathname) ?? DEFAULT_ROUTE);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback(
    (next: Route) => {
      if (next === route) return;
      window.history.pushState(null, "", pathForRoute(next));
      setRoute(next);
    },
    [route],
  );

  return [route, navigate];
}
