import { useCallback, useEffect, useState } from "react";

export type Route = "members" | "billing";

export const ROUTE_PATHS: Record<Route, string> = {
  members: "/members",
  billing: "/billing",
};

export const DEFAULT_ROUTE: Route = "members";

/** Maps a pathname to a screen, or null when it matches neither screen. */
function routeFromPathname(pathname: string): Route | null {
  const normalised = pathname.replace(/\/+$/, "");
  if (normalised === ROUTE_PATHS.members) return "members";
  if (normalised === ROUTE_PATHS.billing) return "billing";
  return null;
}

/**
 * Reads the current URL and returns the screen it should show. Anything that
 * isn't /members or /billing (including "/") falls back to Members, and the
 * address bar is corrected to match without adding a history entry.
 */
function resolveCurrentRoute(): Route {
  const route = routeFromPathname(window.location.pathname);
  if (route) {
    if (window.location.pathname !== ROUTE_PATHS[route]) {
      window.history.replaceState(null, "", ROUTE_PATHS[route]);
    }
    return route;
  }
  window.history.replaceState(null, "", ROUTE_PATHS[DEFAULT_ROUTE]);
  return DEFAULT_ROUTE;
}

/**
 * Minimal router for the two screens. Returns the active route and a
 * `navigate` function that pushes a history entry, so the browser's Back
 * button returns to the previous screen.
 */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(resolveCurrentRoute);

  useEffect(() => {
    const onPopState = () => setRoute(resolveCurrentRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback(
    (next: Route) => {
      if (window.location.pathname !== ROUTE_PATHS[next]) {
        window.history.pushState(null, "", ROUTE_PATHS[next]);
      }
      setRoute(next);
    },
    [],
  );

  return [route, navigate];
}
