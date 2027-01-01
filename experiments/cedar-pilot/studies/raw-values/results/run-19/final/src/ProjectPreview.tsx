import { useState } from "react";
import { Button, Card, CardBody, CardHeader, Dialog, Heading, Inline, Stack, Text } from "@jwrighty/cedar-react";
import "./portal-preview.css";

const PROJECT_NAME = "Harbour redesign";
const PROJECT_FILE_COUNT = 8;

/**
 * A customer's view of the portal, rendered in the dark theme.
 * Dialog content portals to document.body, so it carries its own
 * data-theme="dark" to keep the scrim and panel dark.
 */
export default function ProjectPreview() {
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <section className="portal-preview" data-theme="dark" aria-label="Customer portal preview">
      <Stack gap="lg">
        <Heading level={2} size="md">
          Projects
        </Heading>

        {isDeleted ? (
          <Card padding="lg">
            <CardBody>
              <Text role="status">{`${PROJECT_NAME} was deleted.`}</Text>
            </CardBody>
          </Card>
        ) : (
          <Card padding="none">
            <CardHeader>
              <Heading level={3} size="sm">
                {PROJECT_NAME}
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="md">
                <Text tone="muted">{`${PROJECT_FILE_COUNT} files`}</Text>
                <Inline gap="sm">
                  <Dialog.Root>
                    <Dialog.Trigger variant="secondary">Delete project</Dialog.Trigger>
                    <Dialog.Content data-theme="dark">
                      <Dialog.Title>Delete project?</Dialog.Title>
                      <Text>{`${PROJECT_NAME} and its ${PROJECT_FILE_COUNT} files will be deleted. This action cannot be undone.`}</Text>
                      <Inline gap="sm">
                        <Dialog.Close>Cancel</Dialog.Close>
                        <Dialog.Close variant="primary" onPress={() => setIsDeleted(true)}>
                          Delete
                        </Dialog.Close>
                      </Inline>
                    </Dialog.Content>
                  </Dialog.Root>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        )}
      </Stack>
    </section>
  );
}
