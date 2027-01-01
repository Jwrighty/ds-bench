import { useCallback, useEffect, useState } from "react";

export type Screen = "members" | "billing";

const SCREEN_PATHS: Record<Screen, string> = {
  members: "/members",
  billing: "/billing",
};

const DEFAULT_SCREEN: Screen = "members";

/** Maps a pathname to a screen. Anything unrecognised returns null. */
function screenFromPath(pathname: string): Screen | null {
  const normalised = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (normalised === SCREEN_PATHS.members) return "members";
  if (normalised === SCREEN_PATHS.billing) return "billing";
  return null;
}

/**
 * Reads the current URL. Unknown addresses are replaced with /members so the
 * fallback does not add a history entry.
 */
function readScreen(): Screen {
  const screen = screenFromPath(window.location.pathname);
  if (screen) return screen;
  window.history.replaceState(null, "", SCREEN_PATHS[DEFAULT_SCREEN]);
  return DEFAULT_SCREEN;
}

/**
 * Minimal History API router for two screens. Navigation pushes a history
 * entry, so the browser Back button returns to the previous screen.
 */
export function useScreen(): [Screen, (next: Screen) => void] {
  const [screen, setScreen] = useState<Screen>(readScreen);

  useEffect(() => {
    function handlePopState() {
      setScreen(readScreen());
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((next: Screen) => {
    const path = SCREEN_PATHS[next];
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
    setScreen(next);
  }, []);

  return [screen, navigate];
}
