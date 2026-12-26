import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import PortalPreview from "./PortalPreview";
import "./app.css";

export default function App() {
  return (
    <Stack as="main" gap="lg" className="appearance-page">
      <Stack gap="md">
        <Heading level={1}>Portal appearance</Heading>
        <Text tone="muted">
          See what your customers will get before you switch the customer portal to dark. The
          preview below is interactive, and nothing you do in it affects real projects.
        </Text>
      </Stack>
      <Stack as="section" gap="md" aria-labelledby="preview-heading">
        <Heading level={2} size="md" id="preview-heading">
          Dark theme preview
        </Heading>
        <PortalPreview />
      </Stack>
    </Stack>
  );
}
