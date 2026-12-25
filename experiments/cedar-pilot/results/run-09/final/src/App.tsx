import { useState } from "react";
import {
  Button,
  Heading,
  Popover,
  Radio,
  RadioGroup,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import { projects } from "./projects";
import { useMediaQuery } from "./useMediaQuery";
import "./App.css";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  // Matches the width at which there is room for the options beside the list.
  const hasSideRoom = useMediaQuery("(min-width: 60rem)");

  const sorted = [...projects].sort((a, b) =>
    order === "name"
      ? a.name.localeCompare(b.name)
      : b.updated.localeCompare(a.updated),
  );

  return (
    <main className="projects">
      <div className="projects__header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
          {/* Beside the list where it fits, so that no rows are covered. */}
          <Popover.Content
            aria-label="View options"
            placement={hasSideRoom ? "right top" : "bottom end"}
          >
            <div className="projects__options">
              <RadioGroup
                label="Row spacing"
                value={density}
                onChange={(value) => setDensity(value as Density)}
              >
                <Radio value="comfortable">Comfortable</Radio>
                <Radio value="compact">Compact</Radio>
              </RadioGroup>
              <RadioGroup
                label="Order"
                value={order}
                onChange={(value) => setOrder(value as Order)}
              >
                <Radio value="name">By name</Radio>
                <Radio value="updated">Most recently updated</Radio>
              </RadioGroup>
            </div>
          </Popover.Content>
        </Popover.Root>
      </div>

      {/* Density goes on every cell: a cell's own default overrides the table's. */}
      <Table aria-labelledby="projects-heading" density={density}>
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
              aria-sort={order === "updated" ? "descending" : undefined}
            >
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
    </main>
  );
}
