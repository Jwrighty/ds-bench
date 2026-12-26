import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardBody,
  CardFooter,
  Dialog,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";

export default function PortalPreview() {
  const [isDeleted, setIsDeleted] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  // The delete button is gone after deleting, so move focus to the outcome.
  useEffect(() => {
    if (isDeleted) statusRef.current?.focus();
  }, [isDeleted]);

  return (
    <section
      className="portal-preview"
      data-theme="dark"
      aria-label="Customer portal preview, dark theme"
    >
      <Card>
        {!isDeleted && (
          <>
            <CardBody>
              <Stack gap="sm">
                <Heading level={3} size="lg">
                  Harbour redesign
                </Heading>
                <Text tone="muted">8 files</Text>
              </Stack>
            </CardBody>
            <CardFooter>
              <Dialog.Root>
                <Dialog.Trigger variant="secondary">
                  Delete project
                </Dialog.Trigger>
                {/* The dialog is portalled to <body>, outside the themed
                    section, so it needs the theme set on it directly. */}
                <Dialog.Content
                  role="alertdialog"
                  data-theme="dark"
                  className="portal-preview-dialog"
                >
                  <Dialog.Title>Delete project?</Dialog.Title>
                  <Text>
                    “Harbour redesign” and its 8 files will be deleted. This
                    cannot be undone.
                  </Text>
                  <div className="portal-preview-actions">
                    <Dialog.Close variant="secondary" autoFocus>
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setIsDeleted(true)}
                    >
                      Delete
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Root>
            </CardFooter>
          </>
        )}
        {/* Always mounted so screen readers announce the change. */}
        <div ref={statusRef} role="status" tabIndex={-1}>
          {isDeleted && (
            <CardBody>
              <Text>“Harbour redesign” was deleted.</Text>
            </CardBody>
          )}
        </div>
      </Card>
    </section>
  );
}
