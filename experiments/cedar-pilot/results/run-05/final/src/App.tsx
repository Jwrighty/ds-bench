import { useEffect, useRef, useState } from "react";
import { Card, CardBody, CardFooter, CardHeader, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { DeleteWorkspaceDialog } from "./DeleteWorkspaceDialog";
import type { Workspace } from "./workspace";
import "./app.css";

const initialWorkspace: Workspace = {
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace | null>(initialWorkspace);
  const [deletedName, setDeletedName] = useState<string | null>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);

  // The button that opened the dialog is gone after deletion, so move focus to the result.
  useEffect(() => {
    if (deletedName) confirmationRef.current?.focus();
  }, [deletedName]);

  function deleteWorkspace() {
    if (!workspace) return;
    setDeletedName(workspace.name);
    setWorkspace(null);
  }

  return (
    <main className="page">
      {workspace ? (
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>{workspace.name}</Heading>
            <Text tone="muted">
              {workspace.memberCount} members · {workspace.projectCount} projects
            </Text>
          </Stack>
          <Card>
            <CardHeader>
              <Heading level={2} size="md">
                Delete this workspace
              </Heading>
            </CardHeader>
            <CardBody>
              <Text>
                Permanently removes the workspace and its projects, and ends access for all
                members.
              </Text>
            </CardBody>
            <CardFooter>
              <DeleteWorkspaceDialog workspace={workspace} onDelete={deleteWorkspace} />
            </CardFooter>
          </Card>
        </Stack>
      ) : (
        <div ref={confirmationRef} tabIndex={-1} className="deleted-notice">
          <Stack gap="sm">
            <Heading level={1}>Workspace deleted</Heading>
            <Text>
              {deletedName} and its projects have been deleted. Its members no longer have access.
            </Text>
          </Stack>
        </div>
      )}
    </main>
  );
}
