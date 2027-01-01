import "./App.css";
import { Heading, Text } from "@jwrighty/cedar-react";
import { ProjectPreview } from "./ProjectPreview";

export default function App() {
  return (
    <main className="appearance-page">
      <header className="appearance-page__intro">
        <Heading level={1} size="xl">
          Portal appearance
        </Heading>
        <Text tone="muted">
          Check how the customer portal will look in the dark theme before you switch it on for
          customers. The preview below works like the real portal: actions, confirmations and
          messages behave the same way.
        </Text>
      </header>

      <div className="appearance-page__preview">
        <Text as="span" size="sm" weight="semibold" tone="muted">
          Dark theme preview
        </Text>
        <ProjectPreview />
      </div>
    </main>
  );
}
