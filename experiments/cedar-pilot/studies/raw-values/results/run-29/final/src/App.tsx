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
  Stack,
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";

export default function App() {
  const [isDeleted, setIsDeleted] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <main className="appearance-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Portal appearance
          </Heading>
          <Text tone="muted">
            Preview how the customer portal will look in the dark theme before
            you switch it on. Everything inside the preview below behaves like
            the real portal. This page stays in the light theme.
          </Text>
        </Stack>

        <section
          className="portal-preview"
          data-theme="dark"
          aria-label="Customer portal preview, dark theme"
        >
          <Stack gap="md">
            {isDeleted ? (
              <Card padding="md">
                <CardBody>
                  <div role="status">
                    <Text>Harbour redesign has been deleted.</Text>
                  </div>
                </CardBody>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <Heading level={2} size="sm">
                    Harbour redesign
                  </Heading>
                </CardHeader>
                <CardBody>
                  <Text tone="muted">8 files</Text>
                </CardBody>
                <CardFooter>
                  <Dialog.Root
                    isOpen={isConfirmOpen}
                    onOpenChange={setIsConfirmOpen}
                  >
                    <Dialog.Trigger variant="secondary">
                      Delete project
                    </Dialog.Trigger>
                    <Dialog.Content data-theme="dark">
                      <Dialog.Title>Delete project?</Dialog.Title>
                      <Text tone="muted">This action cannot be undone.</Text>
                      <Inline gap="sm">
                        <Dialog.Close>Cancel</Dialog.Close>
                        <Dialog.Close
                          variant="primary"
                          onPress={() => setIsDeleted(true)}
                        >
                          Delete
                        </Dialog.Close>
                      </Inline>
                    </Dialog.Content>
                  </Dialog.Root>
                </CardFooter>
              </Card>
            )}
          </Stack>
        </section>
      </Stack>
    </main>
  );
}
