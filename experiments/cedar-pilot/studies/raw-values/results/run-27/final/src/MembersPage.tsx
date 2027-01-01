import { Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";
import { members } from "./data";

export function MembersPage() {
  return (
    <section aria-labelledby="members-heading">
      <h2 id="members-heading" style={{ fontSize: "1.5rem", margin: "0 0 1rem" }}>
        Members
      </h2>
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
              <TableCell>
                <Text weight="medium">{member.name}</Text>
              </TableCell>
              <TableCell>{member.email}</TableCell>
              <TableCell>{member.role}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </section>
  );
}
