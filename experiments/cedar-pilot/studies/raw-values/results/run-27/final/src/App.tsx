import type { MouseEvent } from "react";
import { Heading, Text } from "@jwrighty/cedar-react";
import { BillingPage } from "./BillingPage";
import { MembersPage } from "./MembersPage";
import { WORKSPACE_NAME } from "./data";
import { ROUTE_PATHS, type Route, useRoute } from "./router";

const TABS: { route: Route; label: string }[] = [
  { route: "members", label: "Members" },
  { route: "billing", label: "Billing" },
];

export default function App() {
  const [route, navigate] = useRoute();

  return (
    <div style={{ maxWidth: "56rem", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <header style={{ marginBottom: "1.5rem" }}>
        <Text tone="muted" size="sm">
          Workspace
        </Text>
        <Heading level={1} size="lg">
          {WORKSPACE_NAME}
        </Heading>
      </header>

      <nav aria-label="Workspace sections" style={{ marginBottom: "2rem" }}>
        <ul
          style={{
            display: "flex",
            gap: "1.5rem",
            listStyle: "none",
            margin: 0,
            padding: 0,
            borderBottom: "1px solid currentColor",
          }}
        >
          {TABS.map(({ route: to, label }) => {
            const isCurrent = to === route;
            return (
              <li key={to}>
                <a
                  href={ROUTE_PATHS[to]}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                    // Let the browser handle new-tab / new-window clicks.
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                      return;
                    }
                    event.preventDefault();
                    navigate(to);
                  }}
                  style={{
                    display: "inline-block",
                    padding: "0.5rem 0",
                    fontWeight: isCurrent ? 600 : 400,
                    textDecoration: isCurrent ? "underline" : "none",
                    textUnderlineOffset: "0.5rem",
                    textDecorationThickness: "2px",
                    color: "inherit",
                  }}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <main>{route === "billing" ? <BillingPage /> : <MembersPage />}</main>
    </div>
  );
}
