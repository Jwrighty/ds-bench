import { useState } from "react";
import { DeleteWorkspaceDialog } from "./DeleteWorkspaceDialog";
import { WorkspaceDeleted } from "./WorkspaceDeleted";
import { Card, CardBody, CardFooter, CardHeader, Heading, Stack, Text } from "@jwrighty/cedar-react";
import "./App.css";

export interface Workspace {
  name: string;
  memberCount: number;
  projectCount: number;
}

const initialWorkspace: Workspace = {
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace | null>(initialWorkspace);
  const [deletedName, setDeletedName] = useState("");

  function deleteWorkspace() {
    if (!workspace) return;
    setDeletedName(workspace.name);
    setWorkspace(null);
  }

  return (
    <main className="page">
      {workspace ? (
        <Stack gap="lg">
          <Heading level={1}>{workspace.name}</Heading>
          <Text tone="muted">
            {workspace.memberCount} members · {workspace.projectCount} projects
          </Text>
          <Card>
            <CardHeader>
              <Heading level={2} size="md">
                Delete workspace
              </Heading>
            </CardHeader>
            <CardBody>
              <Text>
                Permanently delete this workspace and its projects. All members lose access.
              </Text>
            </CardBody>
            <CardFooter>
              <DeleteWorkspaceDialog workspace={workspace} onDelete={deleteWorkspace} />
            </CardFooter>
          </Card>
        </Stack>
      ) : (
        <WorkspaceDeleted name={deletedName} />
      )}
    </main>
  );
}
