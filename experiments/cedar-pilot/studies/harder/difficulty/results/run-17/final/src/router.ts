import { useEffect, useSyncExternalStore, type MouseEvent } from "react";

export type Route = "/members" | "/billing";

const NAVIGATE_EVENT = "app:navigate";

// A trailing slash is tolerated because pasted links sometimes pick one up.
function toRoute(pathname: string): Route {
  return pathname.replace(/\/+$/, "") === "/billing" ? "/billing" : "/members";
}

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
}

export function useRoute(): Route {
  const route = useSyncExternalStore(subscribe, () =>
    toRoute(window.location.pathname),
  );

  // Correct the address bar for unknown paths. Replacing rather than pushing
  // keeps Back from returning to the bad address and bouncing forward again.
  useEffect(() => {
    if (window.location.pathname !== route) {
      const { search, hash } = window.location;
      window.history.replaceState(null, "", route + search + hash);
    }
  }, [route]);

  return route;
}

/** Click handler for in-app links. The browser keeps modified clicks (new tab etc.). */
export function followLink(event: MouseEvent<HTMLAnchorElement>, to: Route) {
  const { button, metaKey, ctrlKey, shiftKey, altKey } = event;
  if (button !== 0 || metaKey || ctrlKey || shiftKey || altKey) return;
  event.preventDefault();
  if (window.location.pathname === to) return;
  window.history.pushState(null, "", to);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}
