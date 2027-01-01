import { useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";

/** The screens in the app. Each one has its own path. */
export type Route = "members" | "billing";

const DEFAULT_ROUTE: Route = "members";

/** Maps a pathname to a screen. Anything unknown falls back to Members. */
export function routeFromPath(pathname: string): Route {
  const normalised = pathname.replace(/\/+$/, "");
  if (normalised === "/billing") return "billing";
  if (normalised === "/members") return "members";
  return DEFAULT_ROUTE;
}

export function pathFor(route: Route): string {
  return `/${route}`;
}

// Tiny store so that in-app navigation and the browser's Back/Forward buttons
// both re-render subscribers. pushState does not fire popstate by itself.
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function getPathname() {
  return window.location.pathname;
}

/**
 * Go to a screen. Pushes a history entry so the browser's Back button returns
 * to the previous screen.
 */
export function navigate(to: Route) {
  const path = pathFor(to);
  if (window.location.pathname.replace(/\/+$/, "") !== path) {
    window.history.pushState(null, "", path);
  }
  notify();
}

/** The current screen, kept in sync with the address bar and Back/Forward. */
export function useRoute(): Route {
  const pathname = useSyncExternalStore(subscribe, getPathname, getPathname);
  return routeFromPath(pathname);
}

/**
 * Makes sure the address bar shows one of the known paths. Unknown paths are
 * replaced (not pushed) so Back never lands on them.
 */
export function useCanonicalPath() {
  const route = useRoute();
  useEffect(() => {
    if (window.location.pathname.replace(/\/+$/, "") !== pathFor(route)) {
      window.history.replaceState(null, "", pathFor(route));
    }
  }, [route]);
}

interface RouteLinkProps {
  to: Route;
  className?: string;
  children: ReactNode;
}

/** A real link (with an href, so it can be copied or opened in a new tab) that navigates in-app. */
export function RouteLink({ to, className, children }: RouteLinkProps) {
  const current = useRoute();
  const isCurrent = current === to;

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Leave modified clicks (new tab, new window, etc.) to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(to);
  }

  return (
    <a
      href={pathFor(to)}
      className={className}
      aria-current={isCurrent ? "page" : undefined}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
