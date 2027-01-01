import { Heading, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    <main className="admin-page">
      <header className="admin-page__intro">
        <Heading level={1} size="xl">
          Portal appearance
        </Heading>
        <Text tone="muted">
          Preview how the customer portal will look in the dark theme before you switch it on for
          customers. This preview is live: try the actions below, and nothing else on this page
          changes.
        </Text>
      </header>

      <PortalPreview />
    </main>
  );
}
