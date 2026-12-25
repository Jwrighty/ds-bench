import { useState, type FormEvent } from "react";
import { Button, Dialog, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import type { Workspace } from "./App";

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
        {/* Mounted only while the dialog is open, so backing out clears the typed name. */}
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
      <Stack gap="md">
        <Text>
          All {workspace.memberCount} members of <strong>{workspace.name}</strong> will lose
          access, and its {workspace.projectCount} projects will be deleted with it.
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
        <Inline gap="sm">
          <Dialog.Close variant="secondary">Cancel</Dialog.Close>
          <Button type="submit" className="danger-button" isDisabled={!isConfirmed}>
            Delete workspace
          </Button>
        </Inline>
      </Stack>
    </form>
  );
}
