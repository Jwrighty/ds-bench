import { Card, Heading, Table, TableCell, TableHeaderCell, TableRow, Text } from "@jwrighty/cedar-react";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
}

export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@example.com", role: "Owner" },
  { id: "m2", name: "Liam Chen", email: "liam.chen@example.com", role: "Admin" },
  { id: "m3", name: "Sofia Rossi", email: "sofia.rossi@example.com", role: "Member" },
  { id: "m4", name: "Tom Becker", email: "tom.becker@example.com", role: "Member" },
  { id: "m5", name: "Priya Nair", email: "priya.nair@example.com", role: "Viewer" },
];

export function MembersPage() {
  return (
    <section aria-labelledby="members-heading" className="page">
      <Heading id="members-heading" level={2} size="md">
        Members
      </Heading>
      <Text tone="muted" size="sm">
        {members.length} people in this workspace.
      </Text>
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
    </section>
  );
}
