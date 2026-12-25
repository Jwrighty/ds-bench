import { useState, type FormEvent } from "react";
import { Button, Dialog, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import type { Workspace } from "./workspace";

interface DeleteWorkspaceDialogProps {
  workspace: Workspace;
  onDelete: () => void;
}

export function DeleteWorkspaceDialog({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="danger-button">Delete workspace</Dialog.Trigger>
      <Dialog.Content role="alertdialog" isDismissable={false}>
        <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
        {/* Mounted with the dialog, so the typed name is cleared on every reopen. */}
        <ConfirmForm workspace={workspace} onDelete={onDelete} />
      </Dialog.Content>
    </Dialog.Root>
  );
}

function ConfirmForm({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  const [typedName, setTypedName] = useState("");
  const isConfirmed = typedName.trim() === workspace.name;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isConfirmed) onDelete();
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="lg">
        <Stack gap="md">
          <Text>
            All {workspace.memberCount} members will lose access, and all {workspace.projectCount}{" "}
            projects in this workspace will be deleted with it.
          </Text>
          <Text tone="danger" weight="semibold">
            This can’t be undone.
          </Text>
        </Stack>
        <TextField
          label={`Type “${workspace.name}” to confirm`}
          value={typedName}
          onChange={setTypedName}
          autoFocus
          autoComplete="off"
          spellCheck="false"
        />
        <Inline gap="sm" className="dialog-actions">
          <Dialog.Close variant="secondary">Cancel</Dialog.Close>
          <Button type="submit" className="danger-button" isDisabled={!isConfirmed}>
            Delete workspace
          </Button>
        </Inline>
      </Stack>
    </form>
  );
}
