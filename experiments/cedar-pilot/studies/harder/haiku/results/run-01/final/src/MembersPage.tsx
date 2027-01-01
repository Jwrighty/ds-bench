import { Card, Heading, Stack, Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";
import { members } from "./data";

export function MembersPage() {
  return (
    <Stack gap="md">
      <Stack gap="sm">
        <Heading level={2} size="lg">
          Members
        </Heading>
        <Text tone="muted">{members.length} people in this workspace.</Text>
      </Stack>
      <Card>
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
      </Card>
    </Stack>
  );
}
