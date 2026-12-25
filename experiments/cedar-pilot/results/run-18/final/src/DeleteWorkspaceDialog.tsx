import { useId, useState } from "react";
import { Button, Dialog, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import type { Workspace } from "./workspace";

interface DeleteWorkspaceDialogProps {
  workspace: Workspace;
  onDelete: () => void;
}

export function DeleteWorkspaceDialog({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger variant="secondary" className="danger-trigger">
        Delete workspace…
      </Dialog.Trigger>
      {/* A stray click outside must not dismiss it; Escape and Cancel still back out. */}
      <Dialog.Content role="alertdialog" isDismissable={false}>
        <Dialog.Title>Delete {workspace.name}?</Dialog.Title>
        {/* Rendered inside Content so the typed name is discarded on every close. */}
        <Confirmation workspace={workspace} onDelete={onDelete} />
      </Dialog.Content>
    </Dialog.Root>
  );
}

function Confirmation({ workspace, onDelete }: DeleteWorkspaceDialogProps) {
  const [typedName, setTypedName] = useState("");
  const consequencesId = useId();
  const isConfirmed = typedName.trim() === workspace.name;

  return (
    <Stack gap="lg">
      <Stack gap="md" id={consequencesId}>
        <Text>
          All <strong>{workspace.memberCount} members</strong> will lose access, and all{" "}
          <strong>{workspace.projectCount} projects</strong> will be deleted with the workspace.
        </Text>
        <Text weight="semibold" tone="danger">
          This can’t be undone.
        </Text>
      </Stack>

      <TextField
        label={
          <>
            Type <strong>{workspace.name}</strong> to confirm
          </>
        }
        value={typedName}
        onChange={setTypedName}
        aria-describedby={consequencesId}
        autoComplete="off"
        spellCheck="false"
        autoFocus
      />

      <Inline gap="sm" className="actions">
        <Dialog.Close variant="secondary">Cancel</Dialog.Close>
        <Button className="danger-button" isDisabled={!isConfirmed} onPress={onDelete}>
          Delete workspace
        </Button>
      </Inline>
    </Stack>
  );
}
