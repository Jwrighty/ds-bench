import { useCallback, useEffect, useState } from "react";

export type Route = "/members" | "/billing";

/** Maps any pathname to one of the two screens. Anything unknown falls back to Members. */
export function routeFromPathname(pathname: string): Route {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "/billing" ? "/billing" : "/members";
}

/**
 * Minimal History API router for the two screens.
 *
 * - Initial URL decides the screen; non-canonical URLs (e.g. "/", "/nope",
 *   "/billing/") are replaced with the canonical path so the address bar matches.
 * - navigate() pushes a history entry, so the browser Back button returns to
 *   the previous screen.
 * - Back/Forward (popstate) updates the screen.
 */
export function useRoute(): [Route, (to: Route) => void] {
  const [route, setRoute] = useState<Route>(() =>
    routeFromPathname(window.location.pathname),
  );

  useEffect(() => {
    const canonical = routeFromPathname(window.location.pathname);
    if (window.location.pathname !== canonical) {
      window.history.replaceState(null, "", canonical);
    }

    const onPopState = () => {
      setRoute(routeFromPathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: Route) => {
    if (window.location.pathname !== to) {
      window.history.pushState(null, "", to);
    }
    setRoute(to);
  }, []);

  return [route, navigate];
}
