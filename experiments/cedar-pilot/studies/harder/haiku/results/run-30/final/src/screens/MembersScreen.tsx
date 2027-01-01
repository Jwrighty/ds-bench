import { Heading, Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";
import { MEMBERS } from "../data";

export function MembersScreen() {
  return (
    <section aria-labelledby="members-heading">
      <Heading id="members-heading" level={2} size="md">
        Members
      </Heading>
      <Text tone="muted" size="sm">
        {MEMBERS.length} people in this workspace
      </Text>
      <Table>
        <thead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell>Role</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {MEMBERS.map((member) => (
            <TableRow key={member.id}>
              <TableCell>{member.name}</TableCell>
              <TableCell>{member.email}</TableCell>
              <TableCell>{member.role}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </section>
  );
}
