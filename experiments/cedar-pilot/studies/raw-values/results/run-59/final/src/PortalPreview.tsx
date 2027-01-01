import { useState, type CSSProperties } from "react";
import { Card, Dialog, Heading, Stack, Text } from "@jwrighty/cedar-react";

/**
 * Cedar's dark theme attribute. Applied to the preview wrapper and to the
 * portalled dialog, because Dialog renders into document.body and would not
 * inherit the wrapper's theme.
 */
const DARK_THEME = "dark";

interface Project {
  name: string;
  fileCount: number;
}

const INITIAL_PROJECT: Project = { name: "Harbour redesign", fileCount: 8 };

const previewFrame: CSSProperties = {
  background: "var(--semantic-color-surface-page)",
  color: "var(--semantic-color-text-default)",
  border: "1px solid var(--semantic-color-border-default)",
  borderRadius: "0.75rem",
  padding: "1.5rem",
  fontFamily: "var(--semantic-font-body-family)",
};

const actionRow: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.5rem",
};

/**
 * Dark-themed preview of a customer's project page. Everything inside the
 * frame, including the confirmation dialog, is rendered in the dark theme.
 * State is held in memory only.
 */
export function PortalPreview() {
  const [project, setProject] = useState<Project | null>(INITIAL_PROJECT);
  const [deletedName, setDeletedName] = useState<string | null>(null);

  function handleConfirmDelete() {
    if (project) {
      setDeletedName(project.name);
    }
    setProject(null);
  }

  return (
    <div data-theme={DARK_THEME} style={previewFrame}>
      {project ? (
        <Card padding="lg">
          <Stack gap="sm">
            <Heading level={3} size="md">
              {project.name}
            </Heading>
            <Text tone="muted">{project.fileCount} files</Text>
            <div style={actionRow}>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                <Dialog.Content data-theme={DARK_THEME}>
                  <Dialog.Title>Delete {project.name}?</Dialog.Title>
                  <Text>
                    This deletes the project and its {project.fileCount} files. This
                    can't be undone.
                  </Text>
                  <div style={actionRow}>
                    <Dialog.Close variant="primary" onPress={handleConfirmDelete}>
                      Delete project
                    </Dialog.Close>
                    <Dialog.Close>Cancel</Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </div>
          </Stack>
        </Card>
      ) : (
        <Card padding="lg">
          <Text role="status">
            {deletedName ? `${deletedName} was deleted.` : "Project deleted."}
          </Text>
        </Card>
      )}
    </div>
  );
}
