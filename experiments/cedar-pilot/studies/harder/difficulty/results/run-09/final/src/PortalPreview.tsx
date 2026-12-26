import { useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  Dialog,
  Heading,
  Inline,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

/** A live, dark-themed copy of the customer portal. Data is in memory only. */
export default function PortalPreview() {
  const [isConfirming, setConfirming] = useState(false);
  const [isDeleted, setDeleted] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // The "Delete project" button is gone after deleting, so move focus to the result.
  useEffect(() => {
    if (isDeleted) resultRef.current?.focus();
  }, [isDeleted]);

  function confirmDelete() {
    setConfirming(false);
    setDeleted(true);
  }

  return (
    <Stack>
      <section
        className="portal-preview"
        data-theme="dark"
        aria-label="Customer portal preview, dark theme"
      >
        <Card>
          {isDeleted ? (
            <CardBody>
              <div ref={resultRef} tabIndex={-1} role="status">
                <Text>“Harbour redesign” was deleted.</Text>
              </div>
            </CardBody>
          ) : (
            <>
              <CardBody>
                <Heading level={3} size="lg">
                  Harbour redesign
                </Heading>
                <Text tone="muted">8 files</Text>
              </CardBody>
              <CardFooter>
                <Dialog.Root isOpen={isConfirming} onOpenChange={setConfirming}>
                  <Dialog.Trigger>Delete project</Dialog.Trigger>
                  {/* The dialog is portalled to <body>, so it needs its own theme. */}
                  <Dialog.Content
                    role="alertdialog"
                    data-theme="dark"
                    data-portal-preview-overlay="true"
                  >
                    <Dialog.Title>Delete project?</Dialog.Title>
                    <Text>
                      “Harbour redesign” and its 8 files will be deleted. This
                      cannot be undone.
                    </Text>
                    <Inline>
                      <Dialog.Close variant="secondary">Cancel</Dialog.Close>
                      <Dialog.Close onPress={confirmDelete}>Delete</Dialog.Close>
                    </Inline>
                  </Dialog.Content>
                </Dialog.Root>
              </CardFooter>
            </>
          )}
        </Card>
        {/* Dims the preview only, in place of the dialog's full-page scrim. */}
        {isConfirming && <div className="portal-preview-scrim" aria-hidden />}
      </section>

      {/* An admin control, so it sits outside the preview and stays light. */}
      {isDeleted && (
        <Inline>
          <Button variant="secondary" onPress={() => setDeleted(false)}>
            Reset preview
          </Button>
        </Inline>
      )}
    </Stack>
  );
}
