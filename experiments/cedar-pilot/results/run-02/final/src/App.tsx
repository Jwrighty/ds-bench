import { useEffect, useRef, useState } from "react";
import { Box, Card, CardBody, Heading, Stack, Text } from "@jwrighty/cedar-react";
import DeleteWorkspaceDialog from "./DeleteWorkspaceDialog";
import type { Workspace } from "./workspace";
import "./App.css";

const initialWorkspace: Workspace = {
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};

export default function App() {
  const [workspace] = useState(initialWorkspace);
  const [isDeleted, setDeleted] = useState(false);
  const deletedHeading = useRef<HTMLHeadingElement>(null);

  // The button that opened the dialog is gone, so move focus to the outcome.
  useEffect(() => {
    if (isDeleted) deletedHeading.current?.focus();
  }, [isDeleted]);

  return (
    <Box as="main" padding="lg" className="page">
      {isDeleted ? (
        <Card padding="xl">
          <Stack gap="md">
            <Heading level={1} ref={deletedHeading} tabIndex={-1}>
              Workspace deleted
            </Heading>
            <Text>
              {workspace.name} and its {workspace.projectCount} projects have been deleted. Its
              members no longer have access.
            </Text>
          </Stack>
        </Card>
      ) : (
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>{workspace.name}</Heading>
            <Text tone="muted">
              {workspace.memberCount} members · {workspace.projectCount} projects
            </Text>
          </Stack>
          <Card>
            <CardBody>
              <Stack gap="md" className="danger-zone">
                <Heading level={2} size="md">
                  Delete this workspace
                </Heading>
                <Text tone="muted">
                  Removes the workspace and its projects for everyone. This can’t be undone.
                </Text>
                <DeleteWorkspaceDialog workspace={workspace} onDelete={() => setDeleted(true)} />
              </Stack>
            </CardBody>
          </Card>
        </Stack>
      )}
    </Box>
  );
}
