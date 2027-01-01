import { useEffect, useState } from "react";

export type Screen = "members" | "billing";

export const screenPaths: Record<Screen, string> = {
  members: "/members",
  billing: "/billing",
};

/** Any path other than /billing (including / and unknown paths) shows Members. */
export function screenFromPath(pathname: string): Screen {
  return pathname.replace(/\/+$/, "") === "/billing" ? "billing" : "members";
}

/**
 * Minimal History-API router. Each screen has its own URL; navigating pushes a
 * history entry so the browser Back button returns to the previous screen.
 */
export function useScreen(): [Screen, (screen: Screen) => void] {
  const [screen, setScreen] = useState<Screen>(() =>
    screenFromPath(window.location.pathname),
  );

  // Normalise the address bar to the canonical path for the current screen
  // (e.g. "/", "/nope" -> "/members"). Replace, not push, so Back is unaffected.
  useEffect(() => {
    const canonical = screenPaths[screen];
    if (window.location.pathname !== canonical) {
      window.history.replaceState(null, "", canonical);
    }
  }, [screen]);

  useEffect(() => {
    const onPopState = () => setScreen(screenFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (next: Screen) => {
    if (next === screen) return;
    window.history.pushState(null, "", screenPaths[next]);
    setScreen(next);
  };

  return [screen, navigate];
}
