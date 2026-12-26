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
import "./App.css";

type Density = "comfortable" | "compact";
type Order = "name" | "recent";

type Project = {
  id: string;
  name: string;
  owner: string;
  updatedAt: string; // ISO date (YYYY-MM-DD)
};

const PROJECTS: Project[] = [
  { id: "p1", name: "Atlas billing migration", owner: "Priya Nair", updatedAt: "2026-12-22" },
  { id: "p2", name: "Customer onboarding flow", owner: "Marcus Lee", updatedAt: "2026-12-18" },
  { id: "p3", name: "Internal metrics dashboard", owner: "Sam Okafor", updatedAt: "2026-12-24" },
  { id: "p4", name: "Mobile release checklist", owner: "Ana Costa", updatedAt: "2026-11-30" },
  { id: "p5", name: "Search relevance tuning", owner: "Jordan Hughes", updatedAt: "2026-12-10" },
  { id: "p6", name: "Docs site refresh", owner: "Lena Fischer", updatedAt: "2026-12-25" },
];

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function formatDate(iso: string): string {
  // Parse as a local calendar date so the day never shifts with timezone.
  const [y, m, d] = iso.split("-").map(Number);
  return dateFormatter.format(new Date(y, m - 1, d));
}

function asDensity(value: string): Density | null {
  return value === "comfortable" || value === "compact" ? value : null;
}

function asOrder(value: string): Order | null {
  return value === "name" || value === "recent" ? value : null;
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");

  const rows = useMemo(() => {
    const sorted = [...PROJECTS];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return sorted;
  }, [order]);

  return (
    <main className="project-list-page">
      <Stack gap="lg">
        <div className="project-list-header">
          <Heading level={1} size="lg">
            Projects
          </Heading>

          <Popover.Root>
            <Popover.Trigger variant="secondary">View options</Popover.Trigger>
            <Popover.Content aria-label="View options" placement="bottom end">
              <Stack gap="lg">
                <RadioGroup
                  label="Row spacing"
                  value={density}
                  onChange={(value) => {
                    const next = asDensity(value);
                    if (next) setDensity(next);
                  }}
                >
                  <Radio value="comfortable">Comfortable</Radio>
                  <Radio value="compact">Compact</Radio>
                </RadioGroup>
                <RadioGroup
                  label="Order"
                  value={order}
                  onChange={(value) => {
                    const next = asOrder(value);
                    if (next) setOrder(next);
                  }}
                >
                  <Radio value="name">By name</Radio>
                  <Radio value="recent">Most recently updated</Radio>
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
              <TableHeaderCell align="end">Last updated</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {rows.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.owner}</TableCell>
                <TableCell align="end">{formatDate(project.updatedAt)}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </main>
  );
}
