import { useState } from "react";
import {
  Heading,
  Popover,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import { projects, type Project } from "./projects";
import "./ProjectList.css";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

const compare: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  // ISO dates sort correctly as strings.
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function ProjectList() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const sorted = [...projects].sort(compare[order]);

  return (
    <main className="project-list">
      <Stack gap="lg">
        <div className="project-list__header">
          <Heading level={1} id="projects-heading">
            Projects
          </Heading>
          <Popover.Root>
            <Popover.Trigger variant="secondary">View options</Popover.Trigger>
            {/* Opens beside the list rather than over it, so rows stay readable. */}
            <Popover.Content aria-label="View options" placement="right top" size="sm">
              <Stack gap="lg">
                <RadioGroup
                  label="Row spacing"
                  value={density}
                  onChange={(value) => setDensity(value as Density)}
                >
                  <Radio value="comfortable">Comfortable</Radio>
                  <Radio value="compact">Compact</Radio>
                </RadioGroup>
                <RadioGroup label="Order" value={order} onChange={(value) => setOrder(value as Order)}>
                  <Radio value="name">Name</Radio>
                  <Radio value="updated">Recently updated</Radio>
                </RadioGroup>
              </Stack>
            </Popover.Content>
          </Popover.Root>
        </div>

        <Table aria-labelledby="projects-heading" density={density}>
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
