import {
  Card,
  CardBody,
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import { members } from "../workspace";

export function MembersScreen() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={2} size="lg">
          Members
        </Heading>
        <Text tone="muted">
          {members.length} people have access to this workspace.
        </Text>
      </Stack>
      <Card>
        <CardBody>
          <Table>
            <thead>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Email</TableHeaderCell>
                <TableHeaderCell>Role</TableHeaderCell>
              </TableRow>
            </thead>
            <tbody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>{member.name}</TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.role}</TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>
    </Stack>
  );
}
