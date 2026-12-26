import { useMemo, useState } from "react";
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
  Text,
} from "@jwrighty/cedar-react";

type RowSpacing = "comfortable" | "compact";
type SortOrder = "name" | "updated";

interface Project {
  id: string;
  name: string;
  owner: string;
  updatedAt: string; // ISO date (YYYY-MM-DD)
}

const PROJECTS: Project[] = [
  { id: "p1", name: "Atlas billing migration", owner: "Priya Shah", updatedAt: "2026-12-22" },
  { id: "p2", name: "Beacon onboarding flow", owner: "Marcus Lee", updatedAt: "2026-12-19" },
  { id: "p3", name: "Cobalt analytics dashboard", owner: "Dana Okafor", updatedAt: "2026-12-24" },
  { id: "p4", name: "Delta mobile release", owner: "Sam Rivera", updatedAt: "2026-11-30" },
  { id: "p5", name: "Ember design tokens", owner: "Ines Costa", updatedAt: "2026-12-10" },
  { id: "p6", name: "Fjord data export", owner: "Tom Nakamura", updatedAt: "2026-12-25" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function App() {
  const [spacing, setSpacing] = useState<RowSpacing>("comfortable");
  const [order, setOrder] = useState<SortOrder>("name");

  const rows = useMemo(() => {
    const copy = [...PROJECTS];
    if (order === "name") {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return copy;
  }, [order]);

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "var(--space-6, 2rem)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          marginBottom: "1rem",
        }}
      >
        <Heading level={1} size="lg">
          Projects
        </Heading>

        <Popover.Root>
          <Popover.Trigger variant="secondary" size="sm">
            View options
          </Popover.Trigger>
          {/* Non-modal and anchored: the list stays visible, readable and
              clickable underneath, and nothing in the page layout moves. */}
          <Popover.Content aria-label="View options" size="sm" isNonModal>
            <div style={{ display: "grid", gap: "1rem", padding: "1rem" }}>
              <RadioGroup
                label="Row spacing"
                value={spacing}
                onChange={(value) => setSpacing(value as RowSpacing)}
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
                <Radio value="updated">Most recently updated</Radio>
              </RadioGroup>
            </div>
          </Popover.Content>
        </Popover.Root>
      </div>

      <Table density={spacing}>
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
              <TableCell isNumeric>
                <Text as="span" tone="muted">
                  {dateFormatter.format(new Date(`${project.updatedAt}T00:00:00Z`))}
                </Text>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </main>
  );
}
