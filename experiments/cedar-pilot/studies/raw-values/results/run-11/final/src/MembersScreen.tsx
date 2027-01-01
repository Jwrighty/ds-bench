import { Heading, Table, TableCell, TableHeaderCell, TableRow } from "@jwrighty/cedar-react";
import { members } from "./data";

export function MembersScreen() {
  return (
    <section className="screen" aria-labelledby="screen-title">
      <Heading id="screen-title" level={2} size="lg">
        Members
      </Heading>
      <div className="table-scroll">
        <Table aria-label="Workspace members">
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
      </div>
    </section>
  );
}
