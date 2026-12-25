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
  // ISO dates sort correctly as strings.
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

// Wide enough for the options to open beside the list without covering it.
// Keep in step with the list width in App.css.
const roomBesideList = window.matchMedia("(min-width: 68rem)");

function subscribe(onChange: () => void) {
  roomBesideList.addEventListener("change", onChange);
  return () => roomBesideList.removeEventListener("change", onChange);
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const hasRoomBeside = useSyncExternalStore(
    subscribe,
    () => roomBesideList.matches,
  );

  return (
    <Stack as="main" gap="lg" className="projects">
      <div className="projects-header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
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

      {/* Cedar cells default to comfortable, which overrides the Table's
          density, so each cell needs it too. */}
      <Table density={density} aria-labelledby="projects-heading">
        <thead>
          <TableRow>
            <TableHeaderCell density={density}>Name</TableHeaderCell>
            <TableHeaderCell density={density}>Owner</TableHeaderCell>
            <TableHeaderCell density={density} align="end">
              Last updated
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {[...projects].sort(compare[order]).map((project) => (
            <TableRow key={project.name}>
              <TableCell density={density}>{project.name}</TableCell>
              <TableCell density={density}>{project.owner}</TableCell>
              <TableCell density={density} align="end" isNumeric>
                <time dateTime={project.updated}>
                  {dateFormat.format(new Date(project.updated))}
                </time>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
