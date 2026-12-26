import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    <main className="appearance-page">
      <Stack gap="lg">
        <Stack gap="md">
          <Heading level={1} size="2xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            See what your customers will get before you switch the customer
            portal to dark. The preview below works like the real portal, and
            nothing you do in it affects real projects.
          </Text>
        </Stack>
        <Stack as="section" gap="md" aria-labelledby="preview-heading">
          <Heading level={2} size="lg" id="preview-heading">
            Dark theme preview
          </Heading>
          <PortalPreview />
        </Stack>
      </Stack>
    </main>
  );
}
