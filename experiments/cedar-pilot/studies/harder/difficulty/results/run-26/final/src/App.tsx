import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { useEffect } from "react";
import Billing from "./Billing";
import Members from "./Members";
import { onLinkClick, routes, usePath } from "./routing";
import "./app.css";

const workspace = "Northwind Research";

export default function App() {
  const path = usePath();
  const { label } = routes.find((route) => route.path === path)!;

  useEffect(() => {
    document.title = `${label} · ${workspace}`;
  }, [label]);

  return (
    <Stack className="page" gap="lg">
      <Stack as="header" gap="md">
        <Text weight="semibold">{workspace}</Text>
        <nav className="nav" aria-label="Workspace">
          {routes.map((route) => (
            <a
              key={route.path}
              className="nav-link"
              href={route.path}
              aria-current={route.path === path ? "page" : undefined}
              onClick={(event) => onLinkClick(event, route.path)}
            >
              {route.label}
            </a>
          ))}
        </nav>
      </Stack>
      <Stack as="main" gap="lg">
        <Heading level={1} id="screen-title">
          {label}
        </Heading>
        {path === "/billing" ? <Billing /> : <Members />}
      </Stack>
    </Stack>
  );
}
