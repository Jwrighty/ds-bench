import { useState, useSyncExternalStore } from "react";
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

type Spacing = "comfortable" | "compact";
type Order = "name" | "updated";

const compare: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  // ISO dates sort correctly as strings.
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

// Wide enough for the options to sit beside the list without covering it.
const wideQuery = window.matchMedia("(min-width: 60rem)");

function subscribeToWidth(onChange: () => void) {
  wideQuery.addEventListener("change", onChange);
  return () => wideQuery.removeEventListener("change", onChange);
}

export function ProjectList() {
  const [spacing, setSpacing] = useState<Spacing>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const isWide = useSyncExternalStore(subscribeToWidth, () => wideQuery.matches);

  return (
    <Stack as="main" gap="lg" className="project-list">
      <div className="project-list__header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary" size="sm">
            View options
          </Popover.Trigger>
          <Popover.Content
            aria-label="View options"
            size="sm"
            placement={isWide ? "right top" : "bottom end"}
          >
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
                <Radio value="updated">Most recently updated</Radio>
              </RadioGroup>
            </Stack>
          </Popover.Content>
        </Popover.Root>
      </div>

      <Table density={spacing} aria-labelledby="projects-heading">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col" aria-sort={order === "name" ? "ascending" : undefined}>
              Name
            </TableHeaderCell>
            <TableHeaderCell scope="col">Owner</TableHeaderCell>
            <TableHeaderCell scope="col" aria-sort={order === "updated" ? "descending" : undefined}>
              Last updated
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {[...projects].sort(compare[order]).map((project) => (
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
