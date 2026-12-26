import { useState } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  Text,
} from "@jwrighty/cedar-react";
import { DeleteWorkspaceDialog } from "./DeleteWorkspaceDialog";
import { northwindResearch } from "./workspace";

export default function App() {
  const [workspace] = useState(northwindResearch);
  const [isDeleted, setIsDeleted] = useState(false);

  return (
    <main style={{ maxWidth: "40rem", margin: "2rem auto", padding: "0 1rem" }}>
      {isDeleted ? (
        <Card padding="lg" role="status">
          <Stack gap="md">
            <Heading level={1} size="lg">
              {workspace.name} was deleted
            </Heading>
            <Text>
              Its {workspace.memberCount} members no longer have access, and its{" "}
              {workspace.projectCount} projects were deleted with it.
            </Text>
          </Stack>
        </Card>
      ) : (
        <Card>
          <CardHeader style={{ padding: "1.25rem 1.5rem 0" }}>
            <Heading level={1} size="lg">
              {workspace.name}
            </Heading>
          </CardHeader>
          <CardBody style={{ padding: "1rem 1.5rem 1.5rem" }}>
            <Stack gap="md">
              <Text tone="muted">
                {workspace.memberCount} members · {workspace.projectCount} projects
              </Text>
              <div>
                <DeleteWorkspaceDialog
                  workspace={workspace}
                  onConfirm={() => setIsDeleted(true)}
                />
              </div>
            </Stack>
          </CardBody>
        </Card>
      )}
    </main>
  );
}
