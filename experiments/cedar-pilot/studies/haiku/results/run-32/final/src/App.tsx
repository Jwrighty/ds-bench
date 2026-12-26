import { useMemo, useState } from "react";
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

type Density = "comfortable" | "compact";
type SortOrder = "name" | "updated";

interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO date (YYYY-MM-DD). */
  updatedAt: string;
}

// Made-up data, kept in memory.
const PROJECTS: Project[] = [
  { id: "p1", name: "Atlas migration", owner: "Priya Shah", updatedAt: "2026-12-22" },
  { id: "p2", name: "Billing revamp", owner: "Tom Okafor", updatedAt: "2026-12-24" },
  { id: "p3", name: "Customer portal", owner: "Lena Park", updatedAt: "2026-11-30" },
  { id: "p4", name: "Data warehouse", owner: "Marco Ruiz", updatedAt: "2026-12-18" },
  { id: "p5", name: "Mobile onboarding", owner: "Aisha Khan", updatedAt: "2026-12-25" },
  { id: "p6", name: "Search relevance", owner: "Sam Nguyen", updatedAt: "2026-10-14" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC", // ISO dates are calendar dates; avoid local-time shifts.
});

function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<SortOrder>("updated");

  const rows = useMemo(() => {
    const sorted = [...PROJECTS];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Newest first. ISO date strings sort correctly as text.
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return sorted;
  }, [order]);

  return (
    <main style={{ maxWidth: "52rem", margin: "2rem auto", padding: "0 1rem" }}>
      <Stack gap="lg">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <Heading level={1} size="lg">
            Projects
          </Heading>

          {/*
            The options live in a non-modal popover, so opening it does not
            change the list's layout, and the list stays usable behind it.
            Changes apply immediately; there is no confirm step. Close with
            Escape or by clicking elsewhere.
          */}
          <Popover.Root>
            <Popover.Trigger variant="secondary" size="sm">
              View options
            </Popover.Trigger>
            <Popover.Content
              aria-label="View options"
              size="sm"
              placement="bottom end"
              isNonModal
            >
              <Stack gap="md" style={{ padding: "1rem" }}>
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

        <Table density={density}>
          <thead>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Owner</TableHeaderCell>
              <TableHeaderCell>Last updated</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {rows.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.owner}</TableCell>
                <TableCell isNumeric>{formatDate(project.updatedAt)}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </main>
  );
}
