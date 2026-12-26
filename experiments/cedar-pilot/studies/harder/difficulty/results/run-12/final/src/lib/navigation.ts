/** A small in-app router: pathname, search params, push and back. */
import { useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
window.addEventListener("popstate", notify);
if (window.location.pathname === "/") {
  window.history.replaceState(null, "", "/runs");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const router = {
  push(href: string) {
    window.history.pushState(null, "", href);
    notify();
  },
  back() {
    window.history.back();
  },
};

export const useRouter = () => router;

export const usePathname = () =>
  useSyncExternalStore(subscribe, () => window.location.pathname);

export function useSearchParams() {
  const search = useSyncExternalStore(subscribe, () => window.location.search);
  return useMemo(() => new URLSearchParams(search), [search]);
}
