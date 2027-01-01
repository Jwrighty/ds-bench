import { useCallback, useEffect, useState } from "react";

export type Route = "members" | "billing";

const pathByRoute: Record<Route, string> = {
  members: "/members",
  billing: "/billing",
};

/** Any path that is not `/billing` (including `/`) shows Members. */
export function routeForPath(pathname: string): Route {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "/billing" ? "billing" : "members";
}

export function pathForRoute(route: Route): string {
  return pathByRoute[route];
}

/**
 * Minimal History API router. Back/forward work through `popstate`;
 * `navigate` pushes a new history entry so Back returns to the previous screen.
 */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(() =>
    routeForPath(window.location.pathname),
  );

  // Normalise the address bar on load so it matches the screen shown
  // (e.g. "/" or "/nope" become "/members").
  useEffect(() => {
    const canonical = pathForRoute(routeForPath(window.location.pathname));
    if (window.location.pathname !== canonical) {
      window.history.replaceState(
        null,
        "",
        canonical + window.location.search + window.location.hash,
      );
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(routeForPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: Route) => {
    const path = pathForRoute(next);
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
    setRoute(next);
  }, []);

  return [route, navigate];
}
