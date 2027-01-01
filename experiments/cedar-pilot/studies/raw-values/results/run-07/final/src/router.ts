import { useCallback, useEffect, useState } from "react";

// The two screens, each with its own address. Anything else falls back to Members.
export const ROUTES = ["/members", "/billing"] as const;
export type Route = (typeof ROUTES)[number];

const DEFAULT_ROUTE: Route = "/members";

function routeForPathname(pathname: string): Route {
  // Tolerate a trailing slash (e.g. "/billing/"); everything else unknown goes to Members.
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (ROUTES as readonly string[]).includes(trimmed) ? (trimmed as Route) : DEFAULT_ROUTE;
}

/**
 * Minimal History API router. Returns the current route and a `navigate`
 * function that pushes a history entry, so the browser Back button returns to
 * the previous screen. The URL is kept in line with the screen shown; unknown
 * addresses are replaced with /members.
 */
export function useRoute(): [Route, (to: Route) => void] {
  const [route, setRoute] = useState<Route>(() => routeForPathname(window.location.pathname));

  useEffect(() => {
    if (window.location.pathname !== route) {
      window.history.replaceState(null, "", route);
    }
  }, [route]);

  useEffect(() => {
    const onPopState = () => setRoute(routeForPathname(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: Route) => {
    if (window.location.pathname === to) return;
    window.history.pushState(null, "", to);
    setRoute(to);
  }, []);

  return [route, navigate];
}
