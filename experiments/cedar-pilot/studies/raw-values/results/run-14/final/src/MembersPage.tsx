import { Heading, Table, TableCell, TableHeaderCell, TableRow } from "@jwrighty/cedar-react";
import { members } from "./data";

export function MembersPage() {
  return (
    <section aria-labelledby="members-heading" className="page">
      <Heading id="members-heading" level={2} size="lg">
        Members
      </Heading>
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
    </section>
  );
}
