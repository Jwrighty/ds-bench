import { useEffect, useSyncExternalStore } from "react";

/** The screens this app can show. Each one lives at `/${route}`. */
export type Route = "members" | "billing";

export const DEFAULT_ROUTE: Route = "members";

const ROUTE_PATHS: Record<string, Route> = {
  "/members": "members",
  "/billing": "billing",
};

// Fired after a pushState/replaceState, since those do not emit popstate.
const LOCATION_CHANGE = "app:locationchange";

function currentPath(): string {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === "" ? "/" : path;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  window.addEventListener(LOCATION_CHANGE, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(LOCATION_CHANGE, onChange);
  };
}

function notifyLocationChange(): void {
  window.dispatchEvent(new Event(LOCATION_CHANGE));
}

/** Pushes a new history entry so the browser Back button returns to the previous screen. */
export function navigate(route: Route): void {
  const target = `/${route}`;
  if (currentPath() === target) return;
  window.history.pushState(null, "", target);
  notifyLocationChange();
}

/**
 * Returns the screen for the current URL. Unknown paths are replaced (not pushed)
 * with `/members`, so Back does not bounce between the unknown URL and the redirect.
 */
export function useRoute(): Route {
  const path = useSyncExternalStore(subscribe, currentPath, () => "/");
  const route = ROUTE_PATHS[path];

  useEffect(() => {
    if (!route) {
      window.history.replaceState(null, "", `/${DEFAULT_ROUTE}`);
      notifyLocationChange();
    }
  }, [route]);

  return route ?? DEFAULT_ROUTE;
}
