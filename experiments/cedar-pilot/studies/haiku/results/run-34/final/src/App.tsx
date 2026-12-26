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

type Workspace = {
  name: string;
  members: number;
  projects: number;
};

const INITIAL_WORKSPACE: Workspace = {
  name: "Northwind Research",
  members: 14,
  projects: 32,
};

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace | null>(INITIAL_WORKSPACE);
  const [deleted, setDeleted] = useState<Workspace | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const openDialog = () => {
    setConfirmText("");
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setConfirmText("");
  };

  const deleteWorkspace = () => {
    if (!workspace || confirmText !== workspace.name) return;
    setDeleted(workspace);
    setWorkspace(null);
    closeDialog();
  };

  return (
    <main className="screen">
      <Stack gap="lg">
        {deleted ? (
          <Card padding="lg">
            <CardHeader>
              <Heading level={1} size="lg">
                Workspace deleted
              </Heading>
            </CardHeader>
            <CardBody>
              <Text>
                {deleted.name} has been deleted. Its {deleted.projects} projects
                were removed, and its {deleted.members} members no longer have
                access.
              </Text>
            </CardBody>
          </Card>
        ) : workspace ? (
          <>
            <Stack gap="sm">
              <Heading level={1} size="xl">
                {workspace.name}
              </Heading>
              <Inline gap="lg">
                <Stat label="Members" value={String(workspace.members)} padding="md" />
                <Stat label="Projects" value={String(workspace.projects)} padding="md" />
              </Inline>
            </Stack>

            <Card padding="lg">
              <CardHeader>
                <Heading level={2} size="sm">
                  Delete workspace
                </Heading>
              </CardHeader>
              <CardBody>
                <Text tone="muted">
                  Deleting this workspace removes its {workspace.projects} projects
                  and revokes access for its {workspace.members} members. This
                  can't be undone.
                </Text>
              </CardBody>
              <CardFooter>
                <Button variant="secondary" onPress={openDialog}>
                  Delete workspace
                </Button>
              </CardFooter>
            </Card>

            <Dialog.Root
              isOpen={isDialogOpen}
              onOpenChange={(open) => (open ? setIsDialogOpen(true) : closeDialog())}
            >
              <Dialog.Content>
                <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
                <Stack gap="md">
                  <Text>
                    This permanently deletes the <strong>{workspace.name}</strong>{" "}
                    workspace. Its {workspace.members} members will lose access, and
                    its {workspace.projects} projects will be deleted with it.
                  </Text>
                  <Text tone="danger" weight="semibold">
                    This can't be undone.
                  </Text>
                  <TextField
                    label={`Type "${workspace.name}" to confirm`}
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
                      onPress={deleteWorkspace}
                      isDisabled={confirmText !== workspace.name}
                    >
                      Delete workspace
                    </Button>
                  </Inline>
                </Stack>
              </Dialog.Content>
            </Dialog.Root>
          </>
        ) : (
          <Text>No workspace to show.</Text>
        )}
      </Stack>
    </main>
  );
}
