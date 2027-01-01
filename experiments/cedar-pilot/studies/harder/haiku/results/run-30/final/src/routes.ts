export type Screen = "members" | "billing";

/** Maps a URL pathname to a screen. Anything that isn't /billing shows Members. */
export function screenFromPath(pathname: string): Screen {
  const normalised = pathname.replace(/\/+$/, "");
  return normalised === "/billing" ? "billing" : "members";
}

export function pathFor(screen: Screen): string {
  return `/${screen}`;
}
