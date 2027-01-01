import "./App.css";
import { Heading, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";

export default function App() {
  return (
    <main className="admin-page">
      <header className="admin-page__intro">
        <Heading level={1} size="2xl">
          Portal appearance
        </Heading>
        <Text tone="muted">
          Preview how the customer portal will look in the dark theme before you
          switch it on for customers. The preview works like the real portal,
          and nothing you do in it changes the portal for customers.
        </Text>
      </header>

      <section className="admin-page__preview" aria-labelledby="preview-heading">
        <Heading id="preview-heading" level={2} size="md">
          Dark theme preview
        </Heading>
        <PortalPreview />
      </section>
    </main>
  );
}
