import { useState, type FormEvent } from "react";
import { Button, Dialog, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import type { Workspace } from "./workspace";

interface Props {
  workspace: Workspace;
  onDelete: () => void;
}

export default function DeleteWorkspaceDialog({ workspace, onDelete }: Props) {
  const [isOpen, setOpen] = useState(false);
  const [typedName, setTypedName] = useState("");
  const isConfirmed = typedName.trim() === workspace.name;

  function handleOpenChange(open: boolean) {
    setOpen(open);
    // Every attempt starts over, so an earlier confirmation is never reused.
    setTypedName("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isConfirmed) onDelete();
  }

  return (
    <Dialog.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Trigger className="danger-button">Delete workspace…</Dialog.Trigger>
      <Dialog.Content role="alertdialog">
        <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
        <Stack as="form" gap="lg" onSubmit={handleSubmit}>
          <Text>
            All {workspace.memberCount} members will lose access to <strong>{workspace.name}</strong>,
            and its {workspace.projectCount} projects will be deleted with it.
          </Text>
          <Text tone="danger" weight="semibold">
            This can’t be undone.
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
            <Button variant="secondary" onPress={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="danger-button" isDisabled={!isConfirmed}>
              Delete workspace
            </Button>
          </Inline>
        </Stack>
      </Dialog.Content>
    </Dialog.Root>
  );
}
