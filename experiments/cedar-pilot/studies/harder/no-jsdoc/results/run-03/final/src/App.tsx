import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import PortalPreview from "./PortalPreview";

export default function App() {
  return (
    <Stack as="main" gap="lg" style={{ maxWidth: "40rem", margin: "0 auto", padding: "var(--semantic-space-inset-xl)" }}>
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Portal appearance
        </Heading>
        <Text>
          Try the dark theme before you turn it on for your customers. The preview below behaves like the portal, and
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
  );
}
