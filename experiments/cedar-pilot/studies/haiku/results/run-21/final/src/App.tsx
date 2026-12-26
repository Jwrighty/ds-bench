import { useMemo, useState } from "react";
import {
  Heading,
  Popover,
  Radio,
  RadioGroup,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import "./App.css";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

type Project = {
  id: string;
  name: string;
  owner: string;
  /** ISO date (YYYY-MM-DD) of the last update. */
  updated: string;
};

const projects: Project[] = [
  { id: "p1", name: "Atlas redesign", owner: "Priya Nair", updated: "2026-12-22" },
  { id: "p2", name: "Billing migration", owner: "Tom Becker", updated: "2026-11-04" },
  { id: "p3", name: "Customer portal", owner: "Aisha Rahman", updated: "2026-12-24" },
  { id: "p4", name: "Data export tool", owner: "Lucas Moreau", updated: "2026-10-15" },
  { id: "p5", name: "Mobile onboarding", owner: "Mei Tanaka", updated: "2026-12-18" },
  { id: "p6", name: "Status page", owner: "Sam Okafor", updated: "2026-12-01" },
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");

  const visibleProjects = useMemo(() => {
    const sorted = [...projects];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // ISO date strings sort correctly as text; newest first.
      sorted.sort((a, b) => b.updated.localeCompare(a.updated));
    }
    return sorted;
  }, [order]);

  return (
    <main className="app">
      <div className="list-header">
        <Heading level={1} size="lg">
          Projects
        </Heading>

        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
          <Popover.Content aria-label="View options" size="md" isNonModal>
            <div className="view-options">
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
                <Radio value="updated">Most recently updated</Radio>
              </RadioGroup>
            </div>
          </Popover.Content>
        </Popover.Root>
      </div>

      <Table density={density} className="projects-table">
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
                {dateFormatter.format(new Date(project.updated))}
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </main>
  );
}
