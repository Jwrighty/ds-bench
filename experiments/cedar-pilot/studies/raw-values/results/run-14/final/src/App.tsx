import { useEffect, type MouseEvent } from "react";
import { Heading } from "@jwrighty/cedar-react";
import "./app.css";
import { BillingPage } from "./BillingPage";
import { MembersPage } from "./MembersPage";
import { WORKSPACE_NAME } from "./data";
import { useRoute, type Route } from "./routes";

const NAV_ITEMS: { to: Route; label: string }[] = [
  { to: "/members", label: "Members" },
  { to: "/billing", label: "Billing" },
];

export default function App() {
  const [route, navigate] = useRoute();

  const currentLabel = NAV_ITEMS.find((item) => item.to === route)?.label ?? "Members";
  useEffect(() => {
    document.title = `${currentLabel} · ${WORKSPACE_NAME}`;
  }, [currentLabel]);

  return (
    <div className="app">
      <header className="app-header">
        <Heading level={1} size="lg">
          {WORKSPACE_NAME}
        </Heading>
        <nav className="app-nav" aria-label="Workspace">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.to}
              href={item.to}
              aria-current={item.to === route ? "page" : undefined}
              onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                // Let the browser handle modified clicks (new tab, new window).
                if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                  return;
                }
                event.preventDefault();
                navigate(item.to);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main className="app-main">{route === "/billing" ? <BillingPage /> : <MembersPage />}</main>
    </div>
  );
}
