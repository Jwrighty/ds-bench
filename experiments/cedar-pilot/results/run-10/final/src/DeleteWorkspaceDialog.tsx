import { useState, type FormEvent } from "react";
import { Button, Dialog, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import type { Workspace } from "./workspace";

interface Props {
  workspace: Workspace;
  onDelete: () => void;
}

export function DeleteWorkspaceDialog({ workspace, onDelete }: Props) {
  return (
    <Dialog.Root>
      <Dialog.Trigger variant="secondary">Delete workspace…</Dialog.Trigger>
      {/* A stray click outside shouldn't discard the dialog; Cancel and Escape still do. */}
      <Dialog.Content role="alertdialog" isDismissable={false}>
        <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
        {/* Content unmounts on close, so the typed name resets every time. */}
        <ConfirmForm workspace={workspace} onDelete={onDelete} />
      </Dialog.Content>
    </Dialog.Root>
  );
}

function ConfirmForm({ workspace, onDelete }: Props) {
  const [typedName, setTypedName] = useState("");
  const isConfirmed = typedName.trim() === workspace.name;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isConfirmed) onDelete();
  }

  return (
    <Stack as="form" gap="lg" onSubmit={handleSubmit}>
      <Text>
        All {workspace.memberCount} members will lose access, and all{" "}
        {workspace.projectCount} projects will be deleted with the workspace.{" "}
        <strong>This can’t be undone.</strong>
      </Text>
      <TextField
        label={
          <>
            Type <strong>{workspace.name}</strong> to confirm
          </>
        }
        value={typedName}
        onChange={setTypedName}
        autoComplete="off"
        spellCheck="false"
        autoFocus
      />
      <Inline gap="sm" className="dialog-actions">
        <Dialog.Close variant="secondary">Cancel</Dialog.Close>
        <Button type="submit" className="danger-button" isDisabled={!isConfirmed}>
          Delete workspace
        </Button>
      </Inline>
    </Stack>
  );
}
