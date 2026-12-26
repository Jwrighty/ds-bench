import { useEffect, useState, type MouseEvent } from "react";

export type Route = "/members" | "/billing";

/** Anything that isn't Billing is Members. A trailing slash is ignored. */
function toRoute(pathname: string): Route {
  return pathname.replace(/\/+$/, "") === "/billing" ? "/billing" : "/members";
}

export function useRoute() {
  const [route, setRoute] = useState(() => toRoute(window.location.pathname));

  useEffect(() => {
    // Correct unknown addresses in place, so Back doesn't land on them and bounce.
    function syncWithAddress() {
      const next = toRoute(window.location.pathname);
      if (window.location.pathname !== next) {
        const { search, hash } = window.location;
        window.history.replaceState(window.history.state, "", next + search + hash);
      }
      setRoute(next);
    }

    syncWithAddress();
    window.addEventListener("popstate", syncWithAddress);
    return () => window.removeEventListener("popstate", syncWithAddress);
  }, []);

  function follow(event: MouseEvent<HTMLAnchorElement>, to: Route) {
    // Leave "open in new tab" and similar clicks to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (to !== route) {
      window.history.pushState(null, "", to);
      setRoute(to);
    }
  }

  return { route, follow };
}
