import { useEffect, useRef, useState } from "react";
import {
  Card,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

const project = { name: "Harbour redesign", fileCount: 8 };

export function PortalPreview() {
  const [isDeleted, setDeleted] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  // The "Delete project" button is gone after deleting, so move focus to the
  // confirmation instead of letting it fall back to the top of the page.
  useEffect(() => {
    if (isDeleted) statusRef.current?.focus();
  }, [isDeleted]);

  return (
    <Stack as="section" gap="md" aria-labelledby="preview-heading">
      <Heading level={2} size="md" id="preview-heading">
        Dark theme preview
      </Heading>
      <div className="preview-surface" data-theme="dark">
        <Card padding="lg">
          {/* Always rendered, so screen readers announce the text added to it. */}
          <div role="status" ref={statusRef} tabIndex={-1}>
            {isDeleted && <Text>“{project.name}” was deleted.</Text>}
          </div>
          {!isDeleted && (
            <Stack gap="md">
              <Stack gap="sm">
                <Heading level={3} size="lg">
                  {project.name}
                </Heading>
                <Text tone="muted">{project.fileCount} files</Text>
              </Stack>
              <Inline>
                <Dialog.Root>
                  <Dialog.Trigger>Delete project</Dialog.Trigger>
                  {/* The dialog is portalled to <body>, outside the dark
                      wrapper above, so it needs the theme set on it too. */}
                  <Dialog.Content role="alertdialog" data-theme="dark">
                    <Dialog.Title>Delete “{project.name}”?</Dialog.Title>
                    <Text>
                      This deletes the project and its {project.fileCount}{" "}
                      files. You can’t undo this.
                    </Text>
                    <Inline gap="md">
                      <Dialog.Close>Cancel</Dialog.Close>
                      <Dialog.Close
                        variant="primary"
                        onPress={() => setDeleted(true)}
                      >
                        Delete project
                      </Dialog.Close>
                    </Inline>
                  </Dialog.Content>
                </Dialog.Root>
              </Inline>
            </Stack>
          )}
        </Card>
      </div>
    </Stack>
  );
}
