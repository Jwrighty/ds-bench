import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

type Workspace = {
  name: string;
  memberCount: number;
  projectCount: number;
};

const initialWorkspace: Workspace = {
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};

export default function App() {
  // In-memory only: there is no backend, so this state is the source of truth.
  const [workspace, setWorkspace] = useState<Workspace | null>(initialWorkspace);
  const [isOpen, setIsOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  if (workspace === null) {
    return (
      <main>
        <Stack gap="lg">
          <Heading level={1} size="lg">
            Workspace deleted
          </Heading>
          <div role="status">
            <Text tone="muted">
              {initialWorkspace.name} was deleted. Its members no longer have access, and its
              projects were removed with it.
            </Text>
          </div>
        </Stack>
      </main>
    );
  }

  // The owner must type the exact workspace name before delete is enabled.
  const canDelete = confirmText.trim() === workspace.name;

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
    if (!open) {
      setConfirmText("");
    }
  }

  function handleDelete() {
    if (!canDelete) {
      return;
    }
    setWorkspace(null);
    setConfirmText("");
    setIsOpen(false);
  }

  return (
    <main>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            {workspace.name}
          </Heading>
          <Text tone="muted">
            {workspace.memberCount} members · {workspace.projectCount} projects
          </Text>
        </Stack>

        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Delete workspace
            </Heading>
          </CardHeader>
          <CardBody>
            <Text tone="muted">
              Deleting this workspace removes it for all of its members and deletes all of its
              projects. This can't be undone.
            </Text>
          </CardBody>
          <CardFooter>
            <Dialog.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
              <Dialog.Trigger variant="secondary">Delete workspace</Dialog.Trigger>
              <Dialog.Content>
                <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
                <Stack gap="sm">
                  <Text>
                    This permanently deletes the <strong>{workspace.name}</strong> workspace.
                  </Text>
                  <Text>
                    Its {workspace.memberCount} members will lose access to it.
                  </Text>
                  <Text>
                    All {workspace.projectCount} of its projects will be deleted with it.
                  </Text>
                  <Text>This can't be undone.</Text>
                </Stack>
                <TextField
                  label={`Type "${workspace.name}" to confirm`}
                  value={confirmText}
                  onChange={setConfirmText}
                  autoComplete="off"
                />
                <Inline gap="sm">
                  <Dialog.Close>Cancel</Dialog.Close>
                  <Dialog.Close
                    variant="primary"
                    isDisabled={!canDelete}
                    onPress={handleDelete}
                  >
                    Delete workspace
                  </Dialog.Close>
                </Inline>
              </Dialog.Content>
            </Dialog.Root>
          </CardFooter>
        </Card>
      </Stack>
    </main>
  );
}
