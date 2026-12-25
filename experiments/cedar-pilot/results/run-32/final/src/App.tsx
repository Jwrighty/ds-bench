import { useState, useSyncExternalStore } from "react";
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
import { projects, type Project } from "./projects";
import "./App.css";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

const compare: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  // ISO dates sort correctly as strings; newest first.
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

// Wide enough for the options to sit beside the list instead of on top of it.
const roomBeside = window.matchMedia("(min-width: 60rem)");

function useRoomBeside() {
  return useSyncExternalStore(
    (onChange) => {
      roomBeside.addEventListener("change", onChange);
      return () => roomBeside.removeEventListener("change", onChange);
    },
    () => roomBeside.matches,
  );
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const hasRoomBeside = useRoomBeside();
  const sorted = [...projects].sort(compare[order]);

  return (
    <main className="page">
      <Stack gap="lg">
        <div className="page-header">
          <Heading level={1} id="projects-heading">
            Projects
          </Heading>
          <Popover.Root>
            <Popover.Trigger variant="secondary">View options</Popover.Trigger>
            {/* A popover floats over the page, so opening it moves nothing. */}
            <Popover.Content
              aria-label="View options"
              size="sm"
              placement={hasRoomBeside ? "right top" : "bottom end"}
            >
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
                  onChange={(value) => setOrder(value as Order)}
                >
                  <Radio value="name">Name</Radio>
                  <Radio value="updated">Recently updated</Radio>
                </RadioGroup>
              </Stack>
            </Popover.Content>
          </Popover.Root>
        </div>

        <Table density={density} aria-labelledby="projects-heading">
          <thead>
            <TableRow>
              <TableHeaderCell scope="col">Name</TableHeaderCell>
              <TableHeaderCell scope="col">Owner</TableHeaderCell>
              <TableHeaderCell scope="col">Last updated</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {sorted.map((project) => (
              <TableRow key={project.name}>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.owner}</TableCell>
                <TableCell isNumeric>
                  <time dateTime={project.updated}>
                    {dateFormat.format(new Date(project.updated))}
                  </time>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Stack>
    </main>
  );
}
