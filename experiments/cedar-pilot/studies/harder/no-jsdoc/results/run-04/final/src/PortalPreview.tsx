import { useState } from "react";
import {
  Button,
  Card,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

const PREVIEW_THEME = "dark";

const project = { name: "Harbour redesign", fileCount: 8 };

/** The customer portal's project view, shown in the dark theme. */
export function PortalPreview() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <div className="portal-preview" data-theme={PREVIEW_THEME}>
      {/* Always mounted, so screen readers announce the message when it appears. */}
      <div role="status">
        {isDeleted && <Text>{project.name} was deleted.</Text>}
      </div>

      {!isDeleted && (
        <Card padding="xl">
          <Stack gap="lg">
            <Stack gap="sm">
              <Heading level={3} size="lg">
                {project.name}
              </Heading>
              <Text tone="muted">{project.fileCount} files</Text>
            </Stack>

            <Inline>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">
                  Delete project
                </Dialog.Trigger>
                {/* The dialog renders at the end of <body>, outside the wrapper
                    above, so it needs the theme set on it too. */}
                <Dialog.Content
                  role="alertdialog"
                  isDismissable={false}
                  data-theme={PREVIEW_THEME}
                  data-portal-preview-overlay=""
                >
                  <Dialog.Title>Delete {project.name}?</Dialog.Title>
                  <Text>
                    This deletes the project and its {project.fileCount} files.
                    You can’t undo this.
                  </Text>
                  <Inline gap="sm">
                    <Dialog.Close variant="secondary" autoFocus>
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setIsDeleted(true)}
                    >
                      Delete project
                    </Dialog.Close>
                  </Inline>
                </Dialog.Content>
              </Dialog.Root>
            </Inline>
          </Stack>
        </Card>
      )}
    </div>
  );
}
