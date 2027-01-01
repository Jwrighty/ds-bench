import { useState } from "react";
import { Button, Dialog, Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";
import "./App.css";

type Project = {
  name: string;
  fileCount: number;
};

const initialProject: Project = { name: "Harbour redesign", fileCount: 8 };

export default function App() {
  return (
    <main className="appearance-page">
      <Stack gap="lg">
        <Heading level={1} size="2xl">
          Portal appearance
        </Heading>
        <Text tone="muted">
          Preview how the customer portal will look in the dark theme before you
          switch it on for customers. This page stays in the light theme; only
          the preview below is dark.
        </Text>
        <PortalPreview />
      </Stack>
    </main>
  );
}

function PortalPreview() {
  const [project, setProject] = useState<Project | null>(initialProject);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleDelete = (current: Project) => {
    setProject(null);
    setStatusMessage(`"${current.name}" was deleted.`);
  };

  const handleReset = () => {
    setProject(initialProject);
    setStatusMessage(null);
  };

  return (
    <section
      data-theme="dark"
      className="portal-preview"
      aria-label="Customer portal preview, dark theme"
    >
      <Stack gap="lg">
        {project ? (
          <div className="portal-preview__card">
            <Stack gap="md">
              <Heading level={2} size="xl">
                {project.name}
              </Heading>
              <Text tone="muted">{project.fileCount} files</Text>
              <Inline gap="sm">
                <Dialog.Root isOpen={isConfirmOpen} onOpenChange={setConfirmOpen}>
                  <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                  <Dialog.Content data-theme="dark">
                    <Stack gap="lg">
                      <Dialog.Title>Delete project?</Dialog.Title>
                      <Text tone="muted">
                        "{project.name}" and its {project.fileCount} files will be
                        removed. This action cannot be undone.
                      </Text>
                      <Inline gap="sm">
                        <Dialog.Close variant="secondary">Cancel</Dialog.Close>
                        <Dialog.Close
                          variant="primary"
                          onPress={() => handleDelete(project)}
                        >
                          Delete
                        </Dialog.Close>
                      </Inline>
                    </Stack>
                  </Dialog.Content>
                </Dialog.Root>
              </Inline>
            </Stack>
          </div>
        ) : null}

        {statusMessage ? (
          <Stack gap="sm">
            <Text role="status">{statusMessage}</Text>
            <Inline gap="sm">
              <Button variant="ghost" size="sm" onPress={handleReset}>
                Restore preview project
              </Button>
            </Inline>
          </Stack>
        ) : null}
      </Stack>
    </section>
  );
}
