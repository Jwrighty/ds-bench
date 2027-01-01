import { useState } from "react";
import { Button, Dialog, Heading, Text } from "@jwrighty/cedar-react";

const PROJECT_NAME = "Harbour redesign";
const FILE_COUNT = 8;

/**
 * A live copy of the customer portal's project view, rendered in the dark
 * theme. Only this subtree is themed; the admin page around it stays light.
 */
export function ProjectPreview() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <section className="dark-preview" data-theme="dark">
      <Heading level={2} size="lg">
        {PROJECT_NAME}
      </Heading>
      <Text tone="muted">{FILE_COUNT} files</Text>

      <div className="dark-preview__actions">
        <Dialog.Root>
          <Dialog.Trigger variant="secondary" isDisabled={isDeleted}>
            Delete project
          </Dialog.Trigger>
          {/* The dialog renders in a portal at document.body, so it needs its own theme attribute. */}
          <Dialog.Content data-theme="dark">
            <Dialog.Title>Delete {PROJECT_NAME}?</Dialog.Title>
            <Text>
              This deletes the project and its {FILE_COUNT} files. This cannot be undone.
            </Text>
            <Dialog.Close variant="primary" onPress={() => setIsDeleted(true)}>
              Delete project
            </Dialog.Close>
            <Dialog.Close variant="secondary">Cancel</Dialog.Close>
          </Dialog.Content>
        </Dialog.Root>
      </div>

      {isDeleted && (
        <Text role="status" tone="accent">
          {PROJECT_NAME} was deleted.
        </Text>
      )}
    </section>
  );
}
