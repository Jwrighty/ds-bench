import { useState, type CSSProperties } from "react";
import { Card, CardBody, Dialog, Heading, Text } from "@jwrighty/cedar-react";

/**
 * The Cedar theme the customer portal switches to. Cedar ships a matched
 * light/dark pair as `cedar-light` / `cedar-dark`, so the dark preview uses
 * `cedar-dark` to match the light portal's `cedar-light` palette.
 */
const PORTAL_THEME = "cedar-dark";

/**
 * Wraps a subtree in the dark portal theme. Setting `data-theme` here re-skins
 * everything inside it, including the page surface and text colour, which the
 * theme does not apply on its own.
 */
const themedSurface: CSSProperties = {
  background: "var(--semantic-color-surface-page)",
  color: "var(--semantic-color-text-default)",
  borderRadius: "12px",
  padding: "24px",
};

const PROJECT_NAME = "Harbour redesign";
const FILE_COUNT = 8;

export default function DarkPreview() {
  const [deleted, setDeleted] = useState(false);

  return (
    <section aria-labelledby="dark-preview-heading">
      <Heading id="dark-preview-heading" level={2} size="md">
        Dark theme preview
      </Heading>
      <div data-theme={PORTAL_THEME} style={themedSurface}>
        <Card padding="lg">
          <CardBody>
            <Heading level={3} size="sm">
              {PROJECT_NAME}
            </Heading>
            <Text tone="muted">{FILE_COUNT} files</Text>

            {deleted ? (
              <Text role="status" weight="semibold" style={{ marginTop: "16px" }}>
                {PROJECT_NAME} was deleted.
              </Text>
            ) : (
              <div style={{ marginTop: "16px" }}>
                <Dialog.Root>
                  <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                  <Dialog.Content data-theme={PORTAL_THEME}>
                    <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
                    <Text>
                      This permanently deletes the project and its {FILE_COUNT} files.
                      This cannot be undone.
                    </Text>
                    <Dialog.Close variant="ghost">Cancel</Dialog.Close>
                    <Dialog.Close variant="primary" onPress={() => setDeleted(true)}>
                      Delete project
                    </Dialog.Close>
                  </Dialog.Content>
                </Dialog.Root>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
