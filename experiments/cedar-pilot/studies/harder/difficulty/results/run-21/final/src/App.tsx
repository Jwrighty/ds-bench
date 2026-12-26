import { useEffect } from "react";
import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { BillingScreen } from "./BillingScreen";
import { MembersScreen } from "./MembersScreen";
import { followLink, useRoute, type Route } from "./router";
import "./app.css";

const workspaceName = "Northwind Research";

const screens: Record<Route, { title: string; Screen: () => React.JSX.Element }> = {
  "/members": { title: "Members", Screen: MembersScreen },
  "/billing": { title: "Billing", Screen: BillingScreen },
};

export default function App() {
  const route = useRoute();
  const { title, Screen } = screens[route];

  useEffect(() => {
    document.title = `${title} · ${workspaceName}`;
  }, [title]);

  return (
    <Stack className="page" gap="lg">
      <Stack as="header" gap="md">
        <Text weight="semibold" tone="muted">
          {workspaceName}
        </Text>
        {/* Links rather than tabs: each screen is a page with its own address. */}
        <nav className="nav" aria-label="Workspace">
          {(Object.keys(screens) as Route[]).map((to) => (
            <a
              key={to}
              href={to}
              className="nav-link"
              aria-current={to === route ? "page" : undefined}
              onClick={(event) => followLink(event, to)}
            >
              {screens[to].title}
            </a>
          ))}
        </nav>
      </Stack>
      <Stack as="main" gap="lg">
        <Heading level={1}>{title}</Heading>
        <Screen />
      </Stack>
    </Stack>
  );
}
