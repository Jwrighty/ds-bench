import { useEffect, type ComponentType, type MouseEvent } from "react";
import { Heading, Text } from "@jwrighty/cedar-react";
import "./App.css";
import { BillingScreen } from "./BillingScreen";
import { workspaceName } from "./data";
import { MembersScreen } from "./MembersScreen";
import { screenOrder, screens, useScreen, type Screen } from "./route";

const screenComponents: Record<Screen, ComponentType> = {
  members: MembersScreen,
  billing: BillingScreen,
};

export default function App() {
  const [screen, go] = useScreen();
  const ActiveScreen = screenComponents[screen];

  useEffect(() => {
    document.title = `${screens[screen].title} · ${workspaceName}`;
  }, [screen]);

  // Let the browser handle modified clicks (new tab, new window) itself.
  const handleNavClick = (target: Screen) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    go(target);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="workspace">
          <Text size="sm" tone="muted">
            Workspace
          </Text>
          <Heading level={1} size="lg">
            {workspaceName}
          </Heading>
        </div>
        <nav aria-label="Workspace sections" className="app-nav">
          {screenOrder.map((key) => {
            const isCurrent = key === screen;
            return (
              <a
                key={key}
                href={screens[key].path}
                className="app-nav-link"
                aria-current={isCurrent ? "page" : undefined}
                onClick={handleNavClick(key)}
              >
                {screens[key].label}
              </a>
            );
          })}
        </nav>
      </header>
      <main className="app-main">
        <ActiveScreen />
      </main>
    </div>
  );
}
