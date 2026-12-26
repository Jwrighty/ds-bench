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
  Stat,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import "./App.css";

const WORKSPACE = {
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};

export default function App() {
  const [isDeleted, setIsDeleted] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  // The owner must type the exact workspace name before the delete button enables.
  const canDelete = confirmText.trim() === WORKSPACE.name;

  function openDialog() {
    setConfirmText("");
    setIsDialogOpen(true);
  }

  function closeDialog() {
    setIsDialogOpen(false);
    setConfirmText("");
  }

  function deleteWorkspace() {
    if (!canDelete) return;
    setIsDeleted(true);
    closeDialog();
  }

  return (
    <main className="workspace-page">
      <Stack gap="lg">
        <Heading level={1} size="lg">
          Workspace settings
        </Heading>

        {isDeleted ? (
          <div role="status">
            <Card>
              <CardHeader>
                <Heading level={2} size="sm">
                  Workspace deleted
                </Heading>
              </CardHeader>
              <CardBody>
                <Text>
                  {WORKSPACE.name} has been deleted. Its members no longer have
                  access, and its projects were removed with it.
                </Text>
              </CardBody>
            </Card>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                {WORKSPACE.name}
              </Heading>
            </CardHeader>
            <CardBody>
              <Inline gap="lg">
                <Stat label="Members" value={String(WORKSPACE.memberCount)} />
                <Stat label="Projects" value={String(WORKSPACE.projectCount)} />
              </Inline>
            </CardBody>
            <CardFooter>
              <Dialog.Root
                isOpen={isDialogOpen}
                onOpenChange={(isOpen) => (isOpen ? openDialog() : closeDialog())}
              >
                <Dialog.Trigger variant="secondary">Delete workspace</Dialog.Trigger>
                <Dialog.Content role="alertdialog">
                  <Stack gap="lg">
                    <Dialog.Title>Delete {WORKSPACE.name}?</Dialog.Title>
                    <Stack gap="sm">
                      <Text>
                        This permanently deletes the {WORKSPACE.name} workspace.
                      </Text>
                      <Text>
                        Its {WORKSPACE.memberCount} members will lose access to it.
                      </Text>
                      <Text>
                        Its {WORKSPACE.projectCount} projects will be deleted with it.
                      </Text>
                      <Text tone="muted">This can't be undone.</Text>
                    </Stack>
                    <TextField
                      label={`Type "${WORKSPACE.name}" to confirm`}
                      value={confirmText}
                      onChange={setConfirmText}
                      autoComplete="off"
                    />
                    <Inline gap="sm">
                      <Button variant="secondary" onPress={closeDialog}>
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        className="danger-button"
                        isDisabled={!canDelete}
                        onPress={deleteWorkspace}
                      >
                        Delete workspace
                      </Button>
                    </Inline>
                  </Stack>
                </Dialog.Content>
              </Dialog.Root>
            </CardFooter>
          </Card>
        )}
      </Stack>
    </main>
  );
}
