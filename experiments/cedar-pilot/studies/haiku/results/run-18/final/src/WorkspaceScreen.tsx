import { useState } from "react";
import {
  Card,
  CardBody,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

export interface Workspace {
  id: string;
  name: string;
  memberCount: number;
  projectCount: number;
}

// In-memory data only; there is no backend.
const INITIAL_WORKSPACE: Workspace = {
  id: "northwind-research",
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};

export function WorkspaceScreen() {
  const [workspace, setWorkspace] = useState<Workspace | null>(INITIAL_WORKSPACE);
  const [deleted, setDeleted] = useState<Workspace | null>(null);

  if (workspace === null && deleted) {
    return (
      <Card padding="lg">
        <CardBody>
          <Stack gap="sm">
            <Heading level={1} size="lg">
              Workspace deleted
            </Heading>
            <Text role="status">
              {deleted.name} has been deleted. Its {deleted.memberCount} members no
              longer have access, and its {deleted.projectCount} projects were removed.
            </Text>
          </Stack>
        </CardBody>
      </Card>
    );
  }

  if (workspace === null) {
    return null;
  }

  const current = workspace;

  function handleDelete() {
    setDeleted(current);
    setWorkspace(null);
  }

  return (
    <Card padding="lg">
      <CardBody>
        <Stack gap="md">
          <Stack gap="sm">
            <Heading level={1} size="lg">
              {current.name}
            </Heading>
            <Text tone="muted">
              {current.memberCount} members · {current.projectCount} projects
            </Text>
          </Stack>

          <Dialog.Root>
            <Dialog.Trigger variant="secondary">Delete workspace</Dialog.Trigger>
            <Dialog.Content>
              <ConfirmDeleteForm workspace={current} onConfirm={handleDelete} />
            </Dialog.Content>
          </Dialog.Root>
        </Stack>
      </CardBody>
    </Card>
  );
}

interface ConfirmDeleteFormProps {
  workspace: Workspace;
  onConfirm: () => void;
}

// Rendered inside the dialog, so its typed input resets every time the dialog opens.
function ConfirmDeleteForm({ workspace, onConfirm }: ConfirmDeleteFormProps) {
  const [typedName, setTypedName] = useState("");
  const nameMatches = typedName.trim() === workspace.name;

  return (
    <Stack gap="md">
      <Dialog.Title>Delete {workspace.name}?</Dialog.Title>

      <Stack gap="sm">
        <Text>Deleting {workspace.name} will:</Text>
        <Text as="span">
          • Remove access for all {workspace.memberCount} members.
        </Text>
        <Text as="span">
          • Permanently delete all {workspace.projectCount} of its projects.
        </Text>
        <Text as="span" weight="semibold" tone="danger">
          This cannot be undone.
        </Text>
      </Stack>

      <TextField
        label={`Type "${workspace.name}" to confirm`}
        value={typedName}
        onChange={setTypedName}
        autoComplete="off"
      />

      <Inline gap="sm">
        <Dialog.Close variant="primary" isDisabled={!nameMatches} onPress={onConfirm}>
          Delete workspace
        </Dialog.Close>
        <Dialog.Close>Cancel</Dialog.Close>
      </Inline>
    </Stack>
  );
}
