import { Box, Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";
import { useEffect } from "react";
import Billing from "./Billing";
import Members from "./Members";
import { useRoute, type Route } from "./useRoute";
import "./app.css";

const workspace = "Northwind Research";

const screens: Record<Route, { title: string; Screen: () => React.JSX.Element }> = {
  "/members": { title: "Members", Screen: Members },
  "/billing": { title: "Billing", Screen: Billing },
};

export default function App() {
  const { route, follow } = useRoute();
  const { title, Screen } = screens[route];

  // Keeps browser history entries and tabs distinguishable.
  useEffect(() => {
    document.title = `${title} · ${workspace}`;
  }, [title]);

  return (
    <Box className="page" padding="lg">
      <Stack gap="lg">
        <Stack as="header" gap="md">
          <Text weight="semibold" tone="muted">
            {workspace}
          </Text>
          <Inline as="nav" gap="sm" aria-label="Workspace">
            {(Object.keys(screens) as Route[]).map((to) => (
              <a
                key={to}
                className="nav-link"
                href={to}
                aria-current={to === route ? "page" : undefined}
                onClick={(event) => follow(event, to)}
              >
                {screens[to].title}
              </a>
            ))}
          </Inline>
        </Stack>
        <Stack as="main" gap="lg">
          <Heading level={1}>{title}</Heading>
          <Screen />
        </Stack>
      </Stack>
    </Box>
  );
}
