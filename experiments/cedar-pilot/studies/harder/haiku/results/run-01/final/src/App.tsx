import { Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";
import { BillingPage } from "./BillingPage";
import { MembersPage } from "./MembersPage";
import { workspaceName } from "./data";
import { hrefFor, type Page, useRoute } from "./navigation";

const pageLabels: Record<Page, string> = {
  members: "Members",
  billing: "Billing",
};

const navPages: Page[] = ["members", "billing"];

export default function App() {
  const { page, go } = useRoute();

  return (
    <Stack gap="lg" style={{ maxWidth: "56rem", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <Stack gap="sm">
        <Text as="span" size="sm" tone="muted">
          Workspace
        </Text>
        <Heading level={1} size="xl">
          {workspaceName}
        </Heading>
      </Stack>

      <Inline as="nav" gap="md" aria-label="Workspace sections">
        {navPages.map((item) => {
          const isCurrent = item === page;
          return (
            <a
              key={item}
              href={hrefFor(item)}
              aria-current={isCurrent ? "page" : undefined}
              style={{
                fontWeight: isCurrent ? 600 : 400,
                textDecoration: isCurrent ? "underline" : "none",
                textUnderlineOffset: "0.3em",
              }}
              onClick={(event) => {
                // Let the browser handle modified clicks (new tab, etc.).
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                  return;
                }
                event.preventDefault();
                go(item);
              }}
            >
              {pageLabels[item]}
            </a>
          );
        })}
      </Inline>

      <main>{page === "members" ? <MembersPage /> : <BillingPage />}</main>
    </Stack>
  );
}
