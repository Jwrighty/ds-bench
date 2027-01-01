import { useCallback, useEffect, useState } from "react";

export const ROUTES = ["/members", "/billing"] as const;
export type Route = (typeof ROUTES)[number];

const DEFAULT_ROUTE: Route = "/members";

function isRoute(pathname: string): pathname is Route {
  return (ROUTES as readonly string[]).includes(pathname);
}

/**
 * Minimal History API router. Known paths are used as-is; anything else
 * resolves to Members and the URL is corrected with replaceState, so Back
 * does not bounce back to the unknown address.
 */
export function useRoute(): [Route, (to: Route) => void] {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const route: Route = isRoute(pathname) ? pathname : DEFAULT_ROUTE;

  useEffect(() => {
    if (pathname !== route) {
      window.history.replaceState(null, "", route);
      setPathname(route);
    }
  }, [pathname, route]);

  const navigate = useCallback((to: Route) => {
    if (window.location.pathname !== to) {
      window.history.pushState(null, "", to);
    }
    setPathname(to);
  }, []);

  return [route, navigate];
}
