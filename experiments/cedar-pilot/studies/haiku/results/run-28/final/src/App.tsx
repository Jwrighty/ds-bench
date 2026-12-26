import { useMemo, useState } from "react";
import {
  Button,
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
type Order = "name" | "updated";

interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO date (YYYY-MM-DD), so it sorts correctly as a string. */
  updated: string;
}

const PROJECTS: Project[] = [
  { id: "p1", name: "Atlas migration", owner: "Priya Nair", updated: "2026-12-22" },
  { id: "p2", name: "Billing portal", owner: "Tom Okafor", updated: "2026-11-30" },
  { id: "p3", name: "Customer onboarding", owner: "Sam Lee", updated: "2026-12-24" },
  { id: "p4", name: "Data warehouse", owner: "Alex Rossi", updated: "2026-10-14" },
  { id: "p5", name: "Mobile app refresh", owner: "Jordan Kim", updated: "2026-12-18" },
  { id: "p6", name: "Support tooling", owner: "Riley Chen", updated: "2026-09-02" },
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

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");

  const projects = useMemo(() => {
    const sorted = [...PROJECTS];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0));
    }
    return sorted;
  }, [order]);

  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "var(--space-6, 2rem)" }}>
      <Stack gap="lg">
        <Inline gap="md" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Heading level={1} size="xl">
            Projects
          </Heading>

          {/* The popover floats over the list, so opening or closing it never moves the rows. */}
          <Popover.Root>
            <Popover.Trigger variant="ghost" size="sm">
              View options
            </Popover.Trigger>
            <Popover.Content aria-label="View options" isNonModal>
              <Stack gap="md" style={{ padding: "var(--space-4, 1rem)" }}>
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
                  <Radio value="updated">Recently updated</Radio>
                </RadioGroup>
              </Stack>
            </Popover.Content>
          </Popover.Root>
        </Inline>

        <Table density={density}>
          <thead>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Owner</TableHeaderCell>
              <TableHeaderCell>Last updated</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.owner}</TableCell>
                <TableCell isNumeric>{formatDate(project.updated)}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </main>
  );
}
