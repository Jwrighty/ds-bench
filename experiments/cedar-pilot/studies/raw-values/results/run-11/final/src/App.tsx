import { useEffect, type MouseEvent } from "react";
import { Heading } from "@jwrighty/cedar-react";
import "./App.css";
import { BillingScreen } from "./BillingScreen";
import { MembersScreen } from "./MembersScreen";
import { WORKSPACE_NAME } from "./data";
import { ROUTE_PATHS, useRoute, type Route } from "./routing";

const NAV_ITEMS: { route: Route; label: string }[] = [
  { route: "members", label: "Members" },
  { route: "billing", label: "Billing" },
];

export default function App() {
  const [route, navigate] = useRoute();

  useEffect(() => {
    const screen = NAV_ITEMS.find((item) => item.route === route)?.label ?? "";
    document.title = `${screen} · ${WORKSPACE_NAME}`;
  }, [route]);

  function handleNavClick(event: MouseEvent<HTMLAnchorElement>, target: Route) {
    // Let the browser handle new-tab / new-window clicks normally.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(target);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Heading level={1} size="xl" className="workspace-name">
          {WORKSPACE_NAME}
        </Heading>
        <nav aria-label="Workspace sections">
          <ul className="app-nav">
            {NAV_ITEMS.map((item) => {
              const isCurrent = item.route === route;
              return (
                <li key={item.route}>
                  <a
                    className="app-nav-link"
                    href={ROUTE_PATHS[item.route]}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={(event) => handleNavClick(event, item.route)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main className="app-main">
        {route === "members" ? <MembersScreen /> : <BillingScreen />}
      </main>
    </div>
  );
}
