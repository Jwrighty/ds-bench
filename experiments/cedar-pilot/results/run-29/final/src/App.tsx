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
import "./app.css";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

const compare: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  // ISO dates sort correctly as strings; newest first.
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const sorted = [...projects].sort(compare[order]);

  return (
    <Stack as="main" className="project-page">
      <div className="project-header">
        <Heading level={1} size="xl">
          Projects
        </Heading>
        {/* A popover rather than a dialog or inline panel: nothing dims or
            moves the list, choices apply at once, and there is nothing to confirm. */}
        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
          {/* Beside the list where there is room, so it doesn't cover rows. */}
          <Popover.Content placement="end top" size="sm">
            <Stack>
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
                <Radio value="name">Name</Radio>
                <Radio value="updated">Recently updated</Radio>
              </RadioGroup>
            </Stack>
          </Popover.Content>
        </Popover.Root>
      </div>

      {/* Cells carry their own density default, so each one is told explicitly. */}
      <Table aria-label="Projects" density={density} className="project-table">
        <thead>
          <TableRow>
            <TableHeaderCell density={density}>Name</TableHeaderCell>
            <TableHeaderCell density={density}>Owner</TableHeaderCell>
            <TableHeaderCell density={density}>Last updated</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {sorted.map((project) => (
            <TableRow key={project.name}>
              <TableCell density={density}>{project.name}</TableCell>
              <TableCell density={density}>{project.owner}</TableCell>
              <TableCell density={density} isNumeric>
                <time dateTime={project.updated}>
                  {dateFormat.format(new Date(project.updated))}
                </time>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
