import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import ProjectPreview from "./ProjectPreview";

/**
 * Admin "Portal appearance" screen. The page stays in the light theme;
 * only the preview below is dark.
 */
export default function App() {
  return (
    <main>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Portal appearance
          </Heading>
          <Text>
            Preview how the customer portal will look in the dark theme before you turn it on for customers.
            Nothing in the preview changes the live portal.
          </Text>
        </Stack>
        <ProjectPreview />
      </Stack>
    </main>
  );
}
