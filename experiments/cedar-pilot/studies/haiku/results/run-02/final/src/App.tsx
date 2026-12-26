import { useState } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Dialog,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

// In-memory data only: there is no backend in this app.
const workspace = {
  name: "Northwind Research",
  members: 14,
  projects: 32,
};

const pageStyle = { padding: 24, maxWidth: 720 };

export default function App() {
  const [isDeleted, setDeleted] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  if (isDeleted) {
    return (
      <main style={pageStyle}>
        <Stack gap="md">
          <Heading level={1} size="xl">
            Workspace deleted
          </Heading>
          <Text role="status">
            {workspace.name} has been deleted, along with its {workspace.projects}{" "}
            projects. Its {workspace.members} members no longer have access.
          </Text>
        </Stack>
      </main>
    );
  }

  // Exact match, so a stray keystroke or a different workspace name can't confirm.
  const isConfirmed = confirmText.trim() === workspace.name;

  return (
    <main style={pageStyle}>
      <Stack gap="lg">
        <Card>
          <CardHeader>
            <Heading level={1} size="xl">
              {workspace.name}
            </Heading>
          </CardHeader>
          <CardBody>
            <Text>
              {workspace.members} members · {workspace.projects} projects
            </Text>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <Heading level={2} size="md" tone="danger">
              Delete workspace
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack gap="md">
              <Text>
                Deleting {workspace.name} removes it for all {workspace.members}{" "}
                members and deletes its {workspace.projects} projects. This
                cannot be undone.
              </Text>
              <Dialog.Root
                isOpen={isDialogOpen}
                onOpenChange={(open) => {
                  setDialogOpen(open);
                  if (!open) setConfirmText("");
                }}
              >
                <Dialog.Trigger variant="secondary">
                  Delete workspace…
                </Dialog.Trigger>
                <Dialog.Content>
                  <Stack gap="md">
                    <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
                    <Text>
                      This permanently deletes the workspace and everything in
                      it:
                    </Text>
                    <ul>
                      <li>
                        All {workspace.members} members lose access to it.
                      </li>
                      <li>
                        All {workspace.projects} projects in it are deleted.
                      </li>
                      <li>This action cannot be undone.</li>
                    </ul>
                    <TextField
                      label={`Type "${workspace.name}" to confirm`}
                      value={confirmText}
                      onChange={setConfirmText}
                      autoComplete="off"
                    />
                    <div
                      style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}
                    >
                      <Dialog.Close variant="secondary">Cancel</Dialog.Close>
                      <Dialog.Close
                        variant="primary"
                        isDisabled={!isConfirmed}
                        onPress={() => setDeleted(true)}
                      >
                        Delete workspace
                      </Dialog.Close>
                    </div>
                  </Stack>
                </Dialog.Content>
              </Dialog.Root>
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </main>
  );
}
