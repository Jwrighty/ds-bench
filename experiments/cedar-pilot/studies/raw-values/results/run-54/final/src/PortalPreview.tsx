import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardBody,
  Dialog,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

/**
 * Cedar theme applied to everything the customer sees in the preview.
 * `cedar-dark` is the full dark counterpart of `cedar-light` in the token set.
 */
const DARK_THEME = "cedar-dark";

interface Project {
  name: string;
  fileCount: number;
}

const INITIAL_PROJECT: Project = { name: "Harbour redesign", fileCount: 8 };

/**
 * A live preview of the customer portal in the dark theme.
 *
 * Everything inside the wrapper is themed via `data-theme`. The confirmation
 * dialog portals to `document.body`, so it carries its own `data-theme`
 * to stay dark while the admin page around it stays light.
 */
export function PortalPreview() {
  const [project, setProject] = useState<Project | null>(INITIAL_PROJECT);
  const statusRef = useRef<HTMLElement>(null);

  // Once the project is gone the trigger unmounts; move focus to the
  // confirmation message so keyboard and screen reader users land on it.
  useEffect(() => {
    if (project === null) {
      statusRef.current?.focus();
    }
  }, [project]);

  return (
    <div
      data-theme={DARK_THEME}
      style={{
        background: "var(--semantic-color-surface-page)",
        color: "var(--semantic-color-text-default)",
        colorScheme: "dark",
        borderRadius: "var(--semantic-radius-overlay)",
        padding: "var(--semantic-space-inset-lg)",
      }}
    >
      <Stack gap="lg">
        {project ? (
          <Card padding="lg">
            <CardBody>
              <Stack gap="md">
                <Stack gap="sm">
                  <Heading level={3} size="md">
                    {project.name}
                  </Heading>
                  <Text tone="muted">
                    {project.fileCount} files
                  </Text>
                </Stack>

                <Box>
                  <Dialog.Root>
                    <Dialog.Trigger variant="secondary">
                      Delete project
                    </Dialog.Trigger>
                    <Dialog.Content data-theme={DARK_THEME}>
                      <Dialog.Title>Delete “{project.name}”?</Dialog.Title>
                      <Text tone="muted">
                        This deletes the project and its {project.fileCount}{" "}
                        files. This can’t be undone.
                      </Text>
                      <Stack gap="sm">
                        <Dialog.Close
                          variant="primary"
                          onPress={() => setProject(null)}
                        >
                          Delete project
                        </Dialog.Close>
                        <Dialog.Close>Cancel</Dialog.Close>
                      </Stack>
                    </Dialog.Content>
                  </Dialog.Root>
                </Box>
              </Stack>
            </CardBody>
          </Card>
        ) : (
          <Card padding="lg">
            <CardBody>
              <Text
                as="p"
                tone="default"
                weight="medium"
                role="status"
                tabIndex={-1}
                ref={statusRef}
              >
                Project deleted.
              </Text>
            </CardBody>
          </Card>
        )}
      </Stack>
    </div>
  );
}
