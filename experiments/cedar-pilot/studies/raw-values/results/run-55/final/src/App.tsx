import "./App.css";
import { useState } from "react";
import { Button, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";

export default function App() {
  // Changing the key remounts the preview, which resets its in-memory state.
  const [previewRun, setPreviewRun] = useState(0);

  return (
    <main className="appearance-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="2xl">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before you switch it on.
            The preview below behaves like the real portal. Nothing you do in it changes the
            portal for customers.
          </Text>
        </Stack>

        <section aria-labelledby="preview-heading">
          <Stack gap="md">
            <Heading id="preview-heading" level={2} size="lg">
              Dark theme preview
            </Heading>
            <PortalPreview key={previewRun} />
            <div>
              <Button variant="ghost" onPress={() => setPreviewRun((n) => n + 1)}>
                Reset preview
              </Button>
            </div>
          </Stack>
        </section>
      </Stack>
    </main>
  );
}
