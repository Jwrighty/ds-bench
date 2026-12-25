import { useState } from "react";
import {
  Heading,
  Inline,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import { projects } from "./projects";
import { ViewOptions, type Density, type Order } from "./ViewOptions";
import "./App.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");

  const sorted = [...projects].sort((a, b) =>
    order === "name" ? a.name.localeCompare(b.name) : b.updated.localeCompare(a.updated),
  );

  return (
    <main className="page">
      <Stack gap="lg">
        <Inline className="page-header" gap="md">
          <Heading level={1}>Projects</Heading>
          <ViewOptions
            density={density}
            order={order}
            onDensityChange={setDensity}
            onOrderChange={setOrder}
          />
        </Inline>
        {/* Cells default to comfortable, so each one needs the density too. */}
        <Table className="project-table" density={density} aria-label="Projects">
          <thead>
            <TableRow>
              <TableHeaderCell density={density}>Name</TableHeaderCell>
              <TableHeaderCell density={density}>Owner</TableHeaderCell>
              <TableHeaderCell density={density} align="end">
                Last updated
              </TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {sorted.map((project) => (
              <TableRow key={project.id}>
                <TableCell density={density}>{project.name}</TableCell>
                <TableCell density={density}>{project.owner}</TableCell>
                <TableCell density={density} align="end" isNumeric>
                  <time dateTime={project.updated}>
                    {dateFormat.format(new Date(project.updated))}
                  </time>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </main>
  );
}
