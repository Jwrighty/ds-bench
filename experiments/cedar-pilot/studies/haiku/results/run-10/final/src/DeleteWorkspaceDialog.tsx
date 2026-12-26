import { useState } from "react";
import {
  Button,
  Dialog,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import type { Workspace } from "./workspace";

interface DeleteWorkspaceDialogProps {
  workspace: Workspace;
  onConfirm: () => void;
}

/**
 * Delete button plus a confirmation dialog. Nothing is deleted until the owner
 * types the workspace name exactly and presses the delete button. Cancelling,
 * dismissing (Escape / outside click) or closing the dialog leaves the
 * workspace untouched.
 */
export function DeleteWorkspaceDialog({
  workspace,
  onConfirm,
}: DeleteWorkspaceDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [typedName, setTypedName] = useState("");

  const nameMatches = typedName.trim() === workspace.name;

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
    if (!open) setTypedName("");
  }

  function handleConfirm() {
    if (!nameMatches) return;
    setTypedName("");
    setIsOpen(false);
    onConfirm();
  }

  function handleCancel() {
    handleOpenChange(false);
  }

  return (
    <Dialog.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Trigger variant="secondary">Delete workspace</Dialog.Trigger>
      <Dialog.Content>
        <Stack gap="md">
          <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
          <Text tone="danger" weight="semibold">
            This cannot be undone.
          </Text>
          <Text>
            All {workspace.memberCount} members of {workspace.name} will lose
            access to it.
          </Text>
          <Text>
            All {workspace.projectCount} projects in {workspace.name} will be
            deleted with it.
          </Text>
          <TextField
            label={`To confirm, type "${workspace.name}"`}
            value={typedName}
            onChange={setTypedName}
            autoComplete="off"
          />
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
            <Button variant="secondary" onPress={handleCancel}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isDisabled={!nameMatches}
              onPress={handleConfirm}
            >
              Delete workspace
            </Button>
          </div>
        </Stack>
      </Dialog.Content>
    </Dialog.Root>
  );
}
