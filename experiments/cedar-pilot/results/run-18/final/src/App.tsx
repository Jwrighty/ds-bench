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
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <main className="page">
      {isDeleted ? (
        <DeletedNotice name={workspace.name} />
      ) : (
        <Card>
          <CardHeader>
            <Stack gap="sm">
              <Heading level={1}>{workspace.name}</Heading>
              <Text tone="muted">
                {workspace.memberCount} members · {workspace.projectCount} projects
              </Text>
            </Stack>
          </CardHeader>
          <CardBody>
            <Stack gap="sm">
              <Heading level={2} size="md">
                Delete this workspace
              </Heading>
              <Text size="sm" tone="muted">
                Permanently removes the workspace and its projects. Members lose access.
              </Text>
            </Stack>
          </CardBody>
          <CardFooter>
            <DeleteWorkspaceDialog workspace={workspace} onDelete={() => setIsDeleted(true)} />
          </CardFooter>
        </Card>
      )}
    </main>
  );
}

function DeletedNotice({ name }: { name: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The button that opened the dialog no longer exists, so move focus here.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <Card padding="xl">
      <Stack gap="md">
        <Heading level={1} ref={headingRef} tabIndex={-1}>
          {name} was deleted
        </Heading>
        <Text tone="muted">Its projects are gone and its members no longer have access.</Text>
      </Stack>
    </Card>
  );
}
