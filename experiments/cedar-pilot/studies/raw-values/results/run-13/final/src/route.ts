import { useEffect, useState } from "react";

export type Screen = "members" | "billing";

export const screens: Record<Screen, { path: string; label: string; title: string }> = {
  members: { path: "/members", label: "Members", title: "Members" },
  billing: { path: "/billing", label: "Billing", title: "Billing" },
};

export const screenOrder: Screen[] = ["members", "billing"];

/** Maps a pathname to a screen, or null when the path is not one of ours. */
export function screenFromPathname(pathname: string): Screen | null {
  // Tolerate a trailing slash (e.g. "/billing/"), but nothing else.
  const normalised = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const screen of screenOrder) {
    if (screens[screen].path === normalised) return screen;
  }
  return null;
}

/**
 * Reads the screen for the current URL. Any unknown address is replaced with
 * /members so the address bar matches what is on screen, without adding a
 * history entry.
 */
function readScreenFromLocation(): Screen {
  const screen = screenFromPathname(window.location.pathname);
  if (screen) return screen;
  window.history.replaceState(window.history.state, "", screens.members.path);
  return "members";
}

/**
 * Minimal router for the two workspace screens. Switching screens pushes a
 * history entry, so the browser Back button returns to the previous screen.
 */
export function useScreen(): [Screen, (next: Screen) => void] {
  const [screen, setScreen] = useState<Screen>(readScreenFromLocation);

  useEffect(() => {
    const onPopState = () => setScreen(readScreenFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const go = (next: Screen) => {
    if (screenFromPathname(window.location.pathname) !== next) {
      window.history.pushState(null, "", screens[next].path);
    }
    setScreen(next);
  };

  return [screen, go];
}
