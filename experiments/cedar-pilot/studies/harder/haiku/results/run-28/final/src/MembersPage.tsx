import { Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";
import { MEMBERS } from "./data";

export function MembersPage() {
  return (
    <>
      <Text tone="muted">{MEMBERS.length} people in this workspace.</Text>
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
    </>
  );
}
