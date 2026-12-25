import { useState } from "react";
import { Dialog, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import type { Workspace } from "./workspace";

interface DeleteWorkspaceDialogProps {
  workspace: Workspace;
  onDelete: () => void;
}

export function DeleteWorkspaceDialog({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger variant="secondary">Delete workspace…</Dialog.Trigger>
      <Dialog.Content role="alertdialog">
        <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
        <Confirmation workspace={workspace} onDelete={onDelete} />
      </Dialog.Content>
    </Dialog.Root>
  );
}

// Rendered only while the dialog is open, so the typed name resets on every close.
function Confirmation({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  const [typedName, setTypedName] = useState("");
  const isConfirmed = typedName.trim() === workspace.name;

  return (
    <Stack gap="lg">
      <Text>
        All {workspace.memberCount} members will lose access, and all {workspace.projectCount}{" "}
        projects in this workspace will be deleted with it.
      </Text>
      <Text tone="danger" weight="semibold">
        This can’t be undone.
      </Text>
      <TextField
        label={`Type “${workspace.name}” to confirm`}
        value={typedName}
        onChange={setTypedName}
        autoComplete="off"
        spellCheck="false"
        autoFocus
      />
      <Inline gap="sm" className="dialog-actions">
        <Dialog.Close>Cancel</Dialog.Close>
        <Dialog.Close
          variant="primary"
          className="danger-button"
          isDisabled={!isConfirmed}
          onPress={onDelete}
        >
          Delete workspace
        </Dialog.Close>
      </Inline>
    </Stack>
  );
}
