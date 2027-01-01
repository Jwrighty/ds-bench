import { useEffect } from "react";
import { Heading, Text } from "@jwrighty/cedar-react";
import "./App.css";
import { BillingPage } from "./pages/BillingPage";
import { MembersPage } from "./pages/MembersPage";
import { RouteLink, useCanonicalPath, useRoute } from "./router";

const WORKSPACE_NAME = "Northwind Research";

export default function App() {
  const route = useRoute();
  useCanonicalPath();

  useEffect(() => {
    const title = route === "billing" ? "Billing" : "Members";
    document.title = `${title} · ${WORKSPACE_NAME}`;
  }, [route]);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <Heading level={1} size="lg">
            {WORKSPACE_NAME}
          </Heading>
          <Text size="sm" tone="muted">
            Workspace settings
          </Text>
        </div>
        <nav aria-label="Workspace sections" className="workspace-nav">
          <RouteLink to="members">Members</RouteLink>
          <RouteLink to="billing">Billing</RouteLink>
        </nav>
      </header>

      <main>{route === "billing" ? <BillingPage /> : <MembersPage />}</main>
    </div>
  );
}
