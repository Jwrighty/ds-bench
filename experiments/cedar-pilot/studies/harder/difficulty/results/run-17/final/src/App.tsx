import { Box, Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";
import { useEffect } from "react";
import "./app.css";
import Billing from "./Billing";
import Members from "./Members";
import { followLink, useRoute, type Route } from "./router";

const WORKSPACE = "Northwind Research";

const screens = {
  "/members": { title: "Members", Screen: Members },
  "/billing": { title: "Billing", Screen: Billing },
};

export default function App() {
  const route = useRoute();
  const { title, Screen } = screens[route];

  // Distinct titles make history entries and browser tabs tell the screens apart.
  useEffect(() => {
    document.title = `${title} · ${WORKSPACE}`;
  }, [title]);

  return (
    <Box padding="lg" className="page">
      <Stack gap="lg">
        <Stack as="header" gap="md">
          <Text weight="semibold" size="lg">
            {WORKSPACE}
          </Text>
          <Inline as="nav" gap="lg" aria-label="Workspace" className="nav">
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
