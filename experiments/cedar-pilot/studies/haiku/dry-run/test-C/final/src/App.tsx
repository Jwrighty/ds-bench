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
  Text,
} from "@jwrighty/cedar-react";
import "./App.css";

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
  { id: "p1", name: "Atlas migration", owner: "Priya Shah", updated: "2026-12-22" },
  { id: "p2", name: "Billing portal", owner: "Tom Okafor", updated: "2026-12-18" },
  { id: "p3", name: "Customer onboarding", owner: "Mei Lin", updated: "2026-12-23" },
  { id: "p4", name: "Data warehouse", owner: "Jonas Berg", updated: "2026-11-30" },
  { id: "p5", name: "Mobile release", owner: "Ana Costa", updated: "2026-12-10" },
  { id: "p6", name: "Support tooling", owner: "Sam Reid", updated: "2026-12-19" },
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
  const [order, setOrder] = useState<Order>("updated");

  const projects = useMemo(() => {
    const sorted = [...PROJECTS];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.updated.localeCompare(a.updated));
    }
    return sorted;
  }, [order]);

  return (
    <main className="project-page">
      <div className="project-page__header">
        <Heading level={1} size="lg">
          Projects
        </Heading>

        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
          {/* Non-modal: the list stays readable and clickable while the options are open. */}
          <Popover.Content aria-label="View options" isNonModal size="sm">
            <div className="project-page__options">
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

      <Table density={density} className="project-page__table">
        <thead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Owner</TableHeaderCell>
            <TableHeaderCell align="end">Last updated</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {projects.map((project) => (
            <TableRow key={project.id}>
              <TableCell>{project.name}</TableCell>
              <TableCell>{project.owner}</TableCell>
              <TableCell align="end" isNumeric>
                <Text as="span" size="sm">
                  {formatDate(project.updated)}
                </Text>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </main>
  );
}
