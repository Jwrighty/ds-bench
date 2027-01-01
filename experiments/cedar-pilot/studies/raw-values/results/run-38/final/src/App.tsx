import { useEffect, type MouseEvent, type ReactNode } from "react";
import { Heading } from "@jwrighty/cedar-react";
import "./App.css";
import { pathForRoute, useRoute, type Route } from "./routing";
import { workspaceName } from "./data";
import { MembersPage } from "./pages/MembersPage";
import { BillingPage } from "./pages/BillingPage";

const pageTitles: Record<Route, string> = {
  members: "Members",
  billing: "Billing",
};

function RouteLink({
  to,
  current,
  onNavigate,
  children,
}: {
  to: Route;
  current: Route;
  onNavigate: (route: Route) => void;
  children: ReactNode;
}) {
  const isCurrent = to === current;

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Let the browser handle new-tab / new-window clicks normally.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(to);
  }

  return (
    <a
      href={pathForRoute(to)}
      className="app-nav-link"
      aria-current={isCurrent ? "page" : undefined}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

export default function App() {
  const [route, navigate] = useRoute();

  useEffect(() => {
    document.title = `${pageTitles[route]} · ${workspaceName}`;
  }, [route]);

  return (
    <div className="app">
      <header className="app-header">
        <Heading level={1} size="md">
          {workspaceName}
        </Heading>
        <nav aria-label="Workspace" className="app-nav">
          <RouteLink to="members" current={route} onNavigate={navigate}>
            Members
          </RouteLink>
          <RouteLink to="billing" current={route} onNavigate={navigate}>
            Billing
          </RouteLink>
        </nav>
      </header>
      <main className="app-main">
        {route === "members" ? <MembersPage /> : <BillingPage />}
      </main>
    </div>
  );
}
