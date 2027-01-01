import {
  Card,
  CardBody,
  CardHeader,
  Heading,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import { members } from "./data";

export function MembersScreen() {
  return (
    <section aria-labelledby="members-heading" className="screen">
      <Heading id="members-heading" level={2} size="lg">
        Members
      </Heading>
      <Card>
        <CardHeader>
          <Heading level={3} size="sm">
            {members.length} people in this workspace
          </Heading>
        </CardHeader>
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
    </section>
  );
}
