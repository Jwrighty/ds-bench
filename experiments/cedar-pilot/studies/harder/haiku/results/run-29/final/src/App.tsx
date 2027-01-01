import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { ProjectPreview } from "./ProjectPreview";

export default function App() {
  return (
    <main style={{ maxWidth: "48rem", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="2xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal looks in the dark theme before you switch it on for
            customers. The preview below behaves like the real portal.
          </Text>
        </Stack>

        <ProjectPreview />
      </Stack>
    </main>
  );
}
