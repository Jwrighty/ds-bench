import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardBody,
  CardFooter,
  Heading,
  Inline,
  Stack,
  Stat,
  Text,
} from "@jwrighty/cedar-react";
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
        <DeletedNotice workspace={workspace} />
      ) : (
        <Stack gap="lg">
          <Heading level={1}>{workspace.name}</Heading>
          <Inline gap="md" className="stats">
            <Stat label="Members" value={workspace.memberCount} />
            <Stat label="Projects" value={workspace.projectCount} />
          </Inline>
          <Card>
            <CardBody>
              <Stack gap="md">
                <Heading level={2} size="md">
                  Delete this workspace
                </Heading>
                <Text tone="muted">
                  Permanently remove the workspace and its projects for everyone.
                </Text>
              </Stack>
            </CardBody>
            <CardFooter>
              <DeleteWorkspaceDialog
                workspace={workspace}
                onDelete={() => setIsDeleted(true)}
              />
            </CardFooter>
          </Card>
        </Stack>
      )}
    </main>
  );
}

function DeletedNotice({ workspace }: { workspace: Workspace }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The button that opened the dialog is gone, so give focus somewhere useful.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <Stack gap="md">
      <Heading ref={headingRef} level={1} tabIndex={-1}>
        {workspace.name} has been deleted
      </Heading>
      <Text>
        Its {workspace.projectCount} projects were deleted, and its{" "}
        {workspace.memberCount} members no longer have access.
      </Text>
    </Stack>
  );
}
