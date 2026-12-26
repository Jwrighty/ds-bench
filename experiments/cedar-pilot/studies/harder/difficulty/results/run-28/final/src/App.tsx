import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import PortalPreview from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    <main className="appearance-page">
      <Stack gap="lg" className="appearance-content">
        <Stack gap="sm">
          <Heading level={1}>Portal appearance</Heading>
          <Text tone="muted">
            See what your customers will get before you switch the customer portal to dark. The
            preview works like the real portal, and nothing you do in it affects real projects.
          </Text>
        </Stack>

        <Stack as="section" gap="md" aria-labelledby="preview-heading">
          <Heading level={2} size="md" id="preview-heading">
            Dark theme preview
          </Heading>
          <PortalPreview />
        </Stack>
      </Stack>
    </main>
  );
}
