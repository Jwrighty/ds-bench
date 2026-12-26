import { useEffect, useSyncExternalStore, type MouseEvent } from "react";

export const paths = {
  members: "/members",
  billing: "/billing",
} as const;

export type Screen = keyof typeof paths;

// pushState fires no event of its own, so navigate() notifies subscribers.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function currentScreen(): Screen {
  // Pasted links sometimes gain a trailing slash.
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === paths.billing ? "billing" : "members";
}

export function useScreen() {
  const screen = useSyncExternalStore(subscribe, currentScreen);

  // Correct any other address in place, so Back doesn't land on it again.
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (pathname !== paths[screen]) {
      window.history.replaceState(null, "", paths[screen] + search + hash);
    }
  }, [screen]);

  return screen;
}

export function navigate(event: MouseEvent<HTMLAnchorElement>, to: Screen) {
  // Leave "open in new tab" and similar clicks to the browser.
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  event.preventDefault();
  if (to === currentScreen()) return;

  window.history.pushState(null, "", paths[to]);
  listeners.forEach((listener) => listener());
  window.scrollTo(0, 0);
}
