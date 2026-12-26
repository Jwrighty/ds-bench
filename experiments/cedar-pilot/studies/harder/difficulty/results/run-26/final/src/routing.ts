import { useEffect, useSyncExternalStore, type MouseEvent } from "react";

export const routes = [
  { path: "/members", label: "Members" },
  { path: "/billing", label: "Billing" },
] as const;

export type Path = (typeof routes)[number]["path"];

// pushState and replaceState fire no event of their own, so `navigate` notifies.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

/** Anything that isn't a known address is Members. A trailing slash is ignored. */
function toPath(pathname: string): Path {
  const trimmed = pathname.replace(/\/+$/, "");
  return routes.find((route) => route.path === trimmed)?.path ?? "/members";
}

function navigate(path: Path) {
  if (window.location.pathname === path) return;
  window.history.pushState(null, "", path);
  listeners.forEach((listener) => listener());
}

/** The current screen, kept in step with the address bar and Back/Forward. */
export function usePath(): Path {
  const pathname = useSyncExternalStore(subscribe, () => window.location.pathname);
  const path = toPath(pathname);

  // Correct the address in place, so Back doesn't return to the bad one.
  useEffect(() => {
    if (pathname === path) return;
    const { search, hash } = window.location;
    window.history.replaceState(null, "", path + search + hash);
    listeners.forEach((listener) => listener());
  }, [pathname, path]);

  return path;
}

/** Switches screen without a reload. Modified clicks (new tab etc.) are left to the browser. */
export function onLinkClick(event: MouseEvent<HTMLAnchorElement>, path: Path) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(path);
}
