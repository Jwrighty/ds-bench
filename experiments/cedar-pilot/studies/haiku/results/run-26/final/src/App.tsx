import { useMemo, useState } from "react";
import {
  Box,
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
import "./App.css";

type Density = "comfortable" | "compact";
type SortOrder = "name" | "updated";

type Project = {
  id: string;
  name: string;
  owner: string;
  /** ISO date (YYYY-MM-DD), treated as UTC so it never shifts by timezone. */
  updated: string;
};

const projects: Project[] = [
  { id: "1", name: "Atlas migration", owner: "Priya Nair", updated: "2026-12-18" },
  { id: "2", name: "Billing revamp", owner: "Marcus Lee", updated: "2026-11-30" },
  { id: "3", name: "Customer portal", owner: "Sam Okafor", updated: "2026-12-22" },
  { id: "4", name: "Data warehouse", owner: "Jordan Ellis", updated: "2026-10-14" },
  { id: "5", name: "Mobile onboarding", owner: "Alex Rossi", updated: "2026-12-24" },
  { id: "6", name: "Status page", owner: "Morgan Kim", updated: "2026-09-05" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`));
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<SortOrder>("name");

  // Sort into a new array so the source data is never mutated.
  const visibleProjects = useMemo(() => {
    const sorted = [...projects];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.updated.localeCompare(a.updated));
    }
    return sorted;
  }, [order]);

  return (
    <Box as="main" padding="lg">
      <Stack gap="md">
        <div className="projects-header">
          <Heading level={1} size="lg">
            Projects
          </Heading>

          {/* Popover is non-blocking and anchored, so opening it does not move the list. */}
          <Popover.Root>
            <Popover.Trigger variant="secondary">View options</Popover.Trigger>
            <Popover.Content aria-label="View options" size="sm">
              <Stack gap="lg">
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
                  onChange={(value) => setOrder(value as SortOrder)}
                >
                  <Radio value="name">By name</Radio>
                  <Radio value="updated">Recently updated</Radio>
                </RadioGroup>
              </Stack>
            </Popover.Content>
          </Popover.Root>
        </div>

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
                <TableCell>
                  <time dateTime={project.updated}>{formatDate(project.updated)}</time>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </Box>
  );
}
