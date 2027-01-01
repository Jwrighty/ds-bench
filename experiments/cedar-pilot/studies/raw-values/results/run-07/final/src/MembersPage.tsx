import {
  Card,
  Heading,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import { MEMBERS } from "./data";

export function MembersPage() {
  return (
    <section aria-labelledby="page-title" className="page">
      <div className="page-heading">
        <Heading id="page-title" level={2} size="lg">
          Members
        </Heading>
        <Text tone="muted">
          {MEMBERS.length} people in this workspace.
        </Text>
      </div>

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
            {MEMBERS.map((member) => (
              <TableRow key={member.email}>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>{member.role}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Card>
    </section>
  );
}
