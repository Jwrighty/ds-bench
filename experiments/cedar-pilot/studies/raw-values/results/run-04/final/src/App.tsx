import { Heading, Stack } from "@jwrighty/cedar-react";
import type { MouseEvent } from "react";
import "./app.css";
import { screenPaths, type Screen, useScreen } from "./route";
import { BillingScreen } from "./screens/BillingScreen";
import { MembersScreen } from "./screens/MembersScreen";
import { workspaceName } from "./workspace";

const navItems: { screen: Screen; label: string }[] = [
  { screen: "members", label: "Members" },
  { screen: "billing", label: "Billing" },
];

export default function App() {
  const [screen, navigate] = useScreen();

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, next: Screen) => {
    // Let the browser handle new-tab / new-window clicks normally.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(next);
  };

  return (
    <div className="app">
      <header className="app-header">
        <Stack gap="md">
          <Heading level={1} size="xl">
            {workspaceName}
          </Heading>
          <nav aria-label="Workspace sections" className="workspace-nav">
            {navItems.map((item) => {
              const isCurrent = item.screen === screen;
              return (
                <a
                  key={item.screen}
                  href={screenPaths[item.screen]}
                  className="nav-link"
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={(event) => handleNavClick(event, item.screen)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </Stack>
      </header>
      <main className="app-main">
        {screen === "members" ? <MembersScreen /> : <BillingScreen />}
      </main>
    </div>
  );
}
