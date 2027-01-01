import "./App.css";
import type { MouseEvent } from "react";
import { Heading, Text } from "@jwrighty/cedar-react";
import { WORKSPACE_NAME } from "./data";
import { useRoute, type Route } from "./router";
import { MembersPage } from "./MembersPage";
import { BillingPage } from "./BillingPage";

const TABS: { to: Route; label: string }[] = [
  { to: "/members", label: "Members" },
  { to: "/billing", label: "Billing" },
];

// Let the browser handle modified clicks (new tab, new window) and keep the
// link's real href; otherwise navigate in-app with a history entry.
function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, to: Route, navigate: (to: Route) => void) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  navigate(to);
}

export default function App() {
  const [route, navigate] = useRoute();

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <Text as="span" size="sm" tone="muted">
            Workspace
          </Text>
          <Heading level={1} size="xl">
            {WORKSPACE_NAME}
          </Heading>
        </div>

        <nav aria-label="Workspace sections" className="app-nav">
          {TABS.map((tab) => {
            const isCurrent = tab.to === route;
            return (
              <a
                key={tab.to}
                href={tab.to}
                aria-current={isCurrent ? "page" : undefined}
                className="app-nav-link"
                onClick={(event) => handleLinkClick(event, tab.to, navigate)}
              >
                {tab.label}
              </a>
            );
          })}
        </nav>
      </header>

      <main className="app-main">{route === "/billing" ? <BillingPage /> : <MembersPage />}</main>
    </div>
  );
}
