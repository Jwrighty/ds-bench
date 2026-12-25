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
  Text,
} from "@jwrighty/cedar-react";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

type Project = {
  id: string;
  name: string;
  owner: string;
  updatedAt: string; // ISO date (YYYY-MM-DD)
};

const PROJECTS: Project[] = [
  { id: "p1", name: "Atlas migration", owner: "Priya Nair", updatedAt: "2026-12-22" },
  { id: "p2", name: "Billing revamp", owner: "Tom Okafor", updatedAt: "2026-11-30" },
  { id: "p3", name: "Customer portal", owner: "Ana Silva", updatedAt: "2026-12-18" },
  { id: "p4", name: "Data warehouse", owner: "Ben Clarke", updatedAt: "2026-10-04" },
  { id: "p5", name: "Mobile onboarding", owner: "Chloe Martin", updatedAt: "2026-12-24" },
  { id: "p6", name: "Support tooling", owner: "Sam Lee", updatedAt: "2026-09-15" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function sortProjects(projects: Project[], order: Order): Project[] {
  const copy = [...projects];
  if (order === "name") {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    // Most recently updated first. ISO dates sort correctly as strings.
    copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  return copy;
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("updated");

  const rows = useMemo(() => sortProjects(PROJECTS, order), [order]);

  return (
    <main style={{ maxWidth: "56rem", margin: "2rem auto", padding: "0 1rem" }}>
      <Stack gap="lg">
        <header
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

          {/* Non-modal popover: the list stays visible and interactive
              underneath, and opening it does not change the page layout. */}
          <Popover.Root>
            <Popover.Trigger variant="secondary" size="sm">
              View options
            </Popover.Trigger>
            <Popover.Content aria-label="View options" placement="bottom end" isNonModal>
              <Stack gap="md" style={{ padding: "1rem", minWidth: "16rem" }}>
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
        </header>

        <Table density={density}>
          <thead>
            <TableRow>
              <TableHeaderCell density={density}>Name</TableHeaderCell>
              <TableHeaderCell density={density}>Owner</TableHeaderCell>
              <TableHeaderCell density={density}>Last updated</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {rows.map((project) => (
              <TableRow key={project.id}>
                <TableCell density={density}>{project.name}</TableCell>
                <TableCell density={density}>{project.owner}</TableCell>
                <TableCell density={density} isNumeric>
                  <time dateTime={project.updatedAt}>
                    {dateFormatter.format(new Date(`${project.updatedAt}T00:00:00`))}
                  </time>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>

        <Text size="sm" tone="muted">
          {rows.length} projects
        </Text>
      </Stack>
    </main>
  );
}
