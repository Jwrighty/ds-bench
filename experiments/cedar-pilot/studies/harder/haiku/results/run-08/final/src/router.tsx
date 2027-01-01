import { useCallback, useEffect, useState } from "react";

/** The screens this app has. Each one owns a real address. */
export type Screen = "members" | "billing";

const PATHS: Record<Screen, string> = {
  members: "/members",
  billing: "/billing",
};

/** Maps a pathname to a screen. Anything unrecognised falls back to Members. */
function screenForPath(pathname: string): Screen {
  if (pathname === PATHS.billing) return "billing";
  return "members";
}

/**
 * Minimal router on top of the History API.
 *
 * - Opening `/members` or `/billing` shows that screen directly.
 * - Any other address is replaced with `/members`, so Back does not land on it.
 * - `navigate` pushes a history entry, so the browser's Back button returns
 *   to the previous screen.
 */
export function useScreen(): [Screen, (screen: Screen) => void] {
  const [screen, setScreen] = useState<Screen>(() => {
    const current = screenForPath(window.location.pathname);
    if (window.location.pathname !== PATHS[current]) {
      window.history.replaceState(null, "", PATHS[current]);
    }
    return current;
  });

  useEffect(() => {
    const onPopState = () => {
      setScreen(screenForPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: Screen) => {
    if (window.location.pathname !== PATHS[next]) {
      window.history.pushState(null, "", PATHS[next]);
    }
    setScreen(next);
  }, []);

  return [screen, navigate];
}

/** The address for a screen, for use in `href` attributes. */
export function pathFor(screen: Screen): string {
  return PATHS[screen];
}
