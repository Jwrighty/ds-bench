import { useEffect } from "react";
import { Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";
import { Billing } from "./Billing";
import { Members } from "./Members";
import { navigate, paths, useScreen, type Screen } from "./router";
import "./app.css";

const workspace = "Northwind Research";

const titles: Record<Screen, string> = {
  members: "Members",
  billing: "Billing",
};

export default function App() {
  const screen = useScreen();

  // Keeps browser tabs and Back-button history entries tellable apart.
  useEffect(() => {
    document.title = `${titles[screen]} · ${workspace}`;
  }, [screen]);

  return (
    <Stack gap="lg" className="page">
      <Stack as="header" gap="md">
        <Text weight="semibold" tone="muted">
          {workspace}
        </Text>
        <Inline as="nav" gap="sm" className="nav" aria-label="Workspace">
          {(Object.keys(paths) as Screen[]).map((target) => (
            <a
              key={target}
              href={paths[target]}
              className="nav-link"
              aria-current={target === screen ? "page" : undefined}
              onClick={(event) => navigate(event, target)}
            >
              {titles[target]}
            </a>
          ))}
        </Inline>
      </Stack>

      <Stack as="main" gap="lg">
        <Heading level={1} id="screen-title">
          {titles[screen]}
        </Heading>
        {screen === "members" ? (
          <Members labelledBy="screen-title" />
        ) : (
          <Billing />
        )}
      </Stack>
    </Stack>
  );
}
