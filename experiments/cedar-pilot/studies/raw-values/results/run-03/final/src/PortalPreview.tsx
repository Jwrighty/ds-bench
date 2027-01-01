import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Dialog,
  Heading,
  Inline,
  Text,
} from "@jwrighty/cedar-react";
import "./PortalPreview.css";

/**
 * A dark-themed preview of the customer portal. Everything inside the
 * wrapper, including the confirmation dialog (which renders in a portal at
 * document.body), is scoped to the dark theme via `data-theme="dark"`.
 */
export function PortalPreview() {
  const [isOpen, setOpen] = useState(false);
  const [isDeleted, setDeleted] = useState(false);

  return (
    <div className="portal-preview" data-theme="dark">
      <div className="portal-preview__page">
        <Heading level={2} size="lg">
          Projects
        </Heading>

        {isDeleted ? (
          <div className="portal-preview__notice" role="status">
            <Text>Project deleted.</Text>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <Heading level={3} size="sm">
                Harbour redesign
              </Heading>
            </CardHeader>
            <CardBody>
              <Text tone="muted">8 files</Text>
            </CardBody>
            <CardFooter>
              <Dialog.Root isOpen={isOpen} onOpenChange={setOpen}>
                <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                <Dialog.Content data-theme="dark">
                  <Dialog.Title>Delete project?</Dialog.Title>
                  <Text>This action cannot be undone.</Text>
                  <Inline gap="sm">
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Dialog.Close
                      variant="primary"
                      onPress={() => setDeleted(true)}
                    >
                      Delete
                    </Dialog.Close>
                  </Inline>
                </Dialog.Content>
              </Dialog.Root>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}
