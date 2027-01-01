import type { CSSProperties } from "react";
import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";

const pageStyle: CSSProperties = {
  maxWidth: "40rem",
  margin: "0 auto",
  padding: "2rem 1.5rem",
};

export default function App() {
  return (
    <main style={pageStyle}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="2xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Check how the customer portal will look in dark mode before you switch
            it on. The preview below works like the real portal, but nothing you do
            in it is saved.
          </Text>
        </Stack>
        <Stack gap="md">
          <Heading level={2} size="md">
            Dark theme preview
          </Heading>
          <PortalPreview />
        </Stack>
      </Stack>
    </main>
  );
}
