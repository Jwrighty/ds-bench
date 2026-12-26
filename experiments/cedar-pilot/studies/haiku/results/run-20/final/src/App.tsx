import { useMemo, useState } from "react";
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

type Density = "comfortable" | "compact";
type SortOrder = "name" | "updated";

type Project = {
  id: string;
  name: string;
  owner: string;
  /** ISO date (YYYY-MM-DD), so it sorts correctly as a string. */
  updated: string;
};

const projects: Project[] = [
  { id: "p1", name: "Atlas Redesign", owner: "Priya Nair", updated: "2026-12-18" },
  { id: "p2", name: "Billing Migration", owner: "Tom Okafor", updated: "2026-12-22" },
  { id: "p3", name: "Customer Portal", owner: "Mei Lin", updated: "2026-11-30" },
  { id: "p4", name: "Data Pipeline", owner: "Sam Carter", updated: "2026-12-24" },
  { id: "p5", name: "Mobile Onboarding", owner: "Ana Souza", updated: "2026-10-14" },
  { id: "p6", name: "Support Tooling", owner: "Lee Park", updated: "2026-12-10" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`));
}

function sortProjects(list: Project[], order: SortOrder): Project[] {
  const copy = [...list];
  if (order === "name") {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    // Most recently updated first.
    copy.sort((a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0));
  }
  return copy;
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<SortOrder>("updated");

  const visibleProjects = useMemo(() => sortProjects(projects, order), [order]);

  return (
    <Stack gap="md">
      <Inline gap="md">
        <Heading level={1} size="lg">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary" size="sm">
            View options
          </Popover.Trigger>
          {/*
            Non-modal: the list stays usable while the options are open, and
            changes apply straight away. Escape or the trigger closes it.
            The popover is portalled, so opening it does not move the list.
          */}
          <Popover.Content aria-label="View options" isNonModal size="sm">
            <Stack gap="md">
              <RadioGroup
                label="Row spacing"
                value={density}
                onChange={(value) => {
                  if (value === "comfortable" || value === "compact") setDensity(value);
                }}
              >
                <Radio value="comfortable">Comfortable</Radio>
                <Radio value="compact">Compact</Radio>
              </RadioGroup>
              <RadioGroup
                label="Order"
                value={order}
                onChange={(value) => {
                  if (value === "name" || value === "updated") setOrder(value);
                }}
              >
                <Radio value="name">By name</Radio>
                <Radio value="updated">Most recently updated</Radio>
              </RadioGroup>
            </Stack>
          </Popover.Content>
        </Popover.Root>
      </Inline>

      <Table aria-label="Projects" density={density}>
        <thead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Owner</TableHeaderCell>
            <TableHeaderCell>Last updated</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {visibleProjects.map((project) => (
            <TableRow key={project.id}>
              <TableCell>{project.name}</TableCell>
              <TableCell>{project.owner}</TableCell>
              <TableCell>{formatDate(project.updated)}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
