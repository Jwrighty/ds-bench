import { useState } from "react";
import {
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import { projects } from "./projects";
import { ViewOptions, type Density, type Order } from "./ViewOptions";
import "./ProjectList.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function ProjectList() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");

  const sorted = [...projects].sort((a, b) =>
    order === "name" ? a.name.localeCompare(b.name) : b.updatedOn.localeCompare(a.updatedOn),
  );

  return (
    <Stack as="main" gap="lg" className="project-page">
      <div className="project-page__header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <ViewOptions
          density={density}
          onDensityChange={setDensity}
          order={order}
          onOrderChange={setOrder}
        />
      </div>
      <Table density={density} aria-labelledby="projects-heading">
        <thead>
          <TableRow>
            <TableHeaderCell
              scope="col"
              density={density}
              aria-sort={order === "name" ? "ascending" : undefined}
            >
              Name
            </TableHeaderCell>
            <TableHeaderCell scope="col" density={density}>
              Owner
            </TableHeaderCell>
            <TableHeaderCell
              scope="col"
              density={density}
              align="end"
              aria-sort={order === "recent" ? "descending" : undefined}
            >
              Last updated
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {sorted.map((project) => (
            <TableRow key={project.id}>
              {/* Cells default to comfortable, which overrides the Table's density. */}
              <TableCell density={density}>{project.name}</TableCell>
              <TableCell density={density}>{project.owner}</TableCell>
              <TableCell density={density} align="end" isNumeric>
                <time dateTime={project.updatedOn}>
                  {dateFormat.format(new Date(project.updatedOn))}
                </time>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
