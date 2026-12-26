import { useEffect, useSyncExternalStore, type MouseEvent } from "react";

export type Route = "/members" | "/billing";

function routeFor(pathname: string): Route {
  return pathname.replace(/\/+$/, "") === "/billing" ? "/billing" : "/members";
}

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

export function useRoute(): Route {
  const route = useSyncExternalStore(subscribe, () => routeFor(window.location.pathname));

  // Correct unknown addresses in place, so Back never lands on one and bounces.
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (pathname !== route) {
      window.history.replaceState(null, "", route + search + hash);
    }
  }, [route]);

  return route;
}

export function followLink(event: MouseEvent<HTMLAnchorElement>, to: Route) {
  // Leave new-tab, new-window and download clicks to the browser.
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  if (window.location.pathname === to) return;
  window.history.pushState(null, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
