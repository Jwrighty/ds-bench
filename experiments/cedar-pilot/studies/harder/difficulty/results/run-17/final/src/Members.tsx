import {
  Card,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";

const members = [
  { name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { name: "Tomás Herrera", email: "tomas.herrera@northwind.example", role: "Admin" },
  { name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { name: "Jonas Lindqvist", email: "jonas.lindqvist@northwind.example", role: "Member" },
  { name: "Mei Tanaka", email: "mei.tanaka@northwind.example", role: "Member" },
];

export default function Members() {
  return (
    <Card padding="md" className="table-scroll">
      <Table aria-label="Members">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col">Name</TableHeaderCell>
            <TableHeaderCell scope="col">Email</TableHeaderCell>
            <TableHeaderCell scope="col">Role</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {members.map((member) => (
            <TableRow key={member.email}>
              <TableCell>{member.name}</TableCell>
              <TableCell>{member.email}</TableCell>
              <TableCell>{member.role}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Card>
  );
}
