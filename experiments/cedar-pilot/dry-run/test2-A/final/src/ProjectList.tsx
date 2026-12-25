import { useState } from "react";
import {
  Heading,
  Inline,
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

type Spacing = "comfortable" | "compact";
type Order = "name" | "updated";

const compare: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function ProjectList() {
  const [spacing, setSpacing] = useState<Spacing>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const sorted = [...projects].sort(compare[order]);

  return (
    <Stack as="section" gap="lg" aria-labelledby="projects-heading">
      <Inline className="list-header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
          {/* A popover leaves the list undimmed and in place. It opens to the
              side so that it doesn't cover the rows being compared. */}
          <Popover.Content aria-label="View options" placement="right top" size="sm">
            <Stack gap="lg">
              <RadioGroup
                label="Row spacing"
                value={spacing}
                onChange={(value) => setSpacing(value as Spacing)}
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
      </Inline>

      <Table density={spacing} aria-labelledby="projects-heading">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col">Name</TableHeaderCell>
            <TableHeaderCell scope="col">Owner</TableHeaderCell>
            <TableHeaderCell scope="col">Last updated</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {sorted.map((project) => (
            <TableRow key={project.id}>
              <TableCell>{project.name}</TableCell>
              <TableCell>{project.owner}</TableCell>
              <TableCell isNumeric>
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
