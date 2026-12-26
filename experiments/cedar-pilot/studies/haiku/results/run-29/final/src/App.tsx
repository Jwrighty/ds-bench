import { useMemo, useState } from "react";
import {
  Button,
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
import "./App.css";

type RowSpacing = "comfortable" | "compact";
type SortOrder = "name" | "updated";

type Project = {
  id: string;
  name: string;
  owner: string;
  updatedAt: string; // ISO date
};

const projects: Project[] = [
  { id: "p1", name: "Atlas billing migration", owner: "Priya Nair", updatedAt: "2026-12-22" },
  { id: "p2", name: "Customer onboarding flow", owner: "Sam Okafor", updatedAt: "2026-12-18" },
  { id: "p3", name: "Analytics dashboard", owner: "Lena Fischer", updatedAt: "2026-12-24" },
  { id: "p4", name: "Mobile release checklist", owner: "Diego Alvarez", updatedAt: "2026-11-30" },
  { id: "p5", name: "Docs site refresh", owner: "Mei Tanaka", updatedAt: "2026-12-10" },
  { id: "p6", name: "Payments reconciliation", owner: "Tom Brandt", updatedAt: "2026-12-25" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function App() {
  const [rowSpacing, setRowSpacing] = useState<RowSpacing>("comfortable");
  const [sortOrder, setSortOrder] = useState<SortOrder>("name");

  const visibleProjects = useMemo(() => {
    const sorted = [...projects];
    if (sortOrder === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return sorted;
  }, [sortOrder]);

  return (
    <main className="project-page">
      <Stack gap="md">
        <div className="project-page__heading">
          <Heading level={1} size="lg">
            Projects
          </Heading>

          <Popover.Root>
            <Popover.Trigger variant="secondary">View options</Popover.Trigger>
            <Popover.Content aria-label="View options">
              <Stack gap="md">
                <RadioGroup
                  label="Row spacing"
                  value={rowSpacing}
                  onChange={(value) => setRowSpacing(value as RowSpacing)}
                >
                  <Radio value="comfortable">Comfortable</Radio>
                  <Radio value="compact">Compact</Radio>
                </RadioGroup>
                <RadioGroup
                  label="Order"
                  value={sortOrder}
                  onChange={(value) => setSortOrder(value as SortOrder)}
                >
                  <Radio value="name">By name</Radio>
                  <Radio value="updated">Most recently updated</Radio>
                </RadioGroup>
              </Stack>
            </Popover.Content>
          </Popover.Root>
        </div>

        <Table density={rowSpacing}>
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
                <TableCell isNumeric>
                  <Text as="span">
                    {dateFormatter.format(new Date(project.updatedAt))}
                  </Text>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </main>
  );
}
