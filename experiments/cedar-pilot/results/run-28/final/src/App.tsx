import { useState, useSyncExternalStore } from "react";
import {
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
import { projects, type Project } from "./projects";

type Density = "comfortable" | "compact";
type Order = "name" | "updated";

const compare: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

// Wide enough for the options to sit beside the list without covering it.
const besideQuery = window.matchMedia("(min-width: 58rem)");

function subscribe(onChange: () => void) {
  besideQuery.addEventListener("change", onChange);
  return () => besideQuery.removeEventListener("change", onChange);
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");
  const hasRoomBeside = useSyncExternalStore(subscribe, () => besideQuery.matches);

  return (
    <Stack as="main" gap="md" style={{ maxWidth: "40rem", padding: "var(--base-space-6)" }}>
      <Inline gap="md" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <Heading level={1}>Projects</Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary" size="sm">
            View options
          </Popover.Trigger>
          {/* A popover rather than a dialog: no backdrop, so the list stays readable. */}
          <Popover.Content
            aria-label="View options"
            size="sm"
            placement={hasRoomBeside ? "right top" : "bottom end"}
          >
            <Stack gap="md">
              <RadioGroup
                label="Row spacing"
                value={density}
                onChange={(value) => setDensity(value as Density)}
              >
                <Radio value="comfortable">Comfortable</Radio>
                <Radio value="compact">Compact</Radio>
              </RadioGroup>
              <RadioGroup label="Order" value={order} onChange={(value) => setOrder(value as Order)}>
                <Radio value="name">Name</Radio>
                <Radio value="updated">Recently updated</Radio>
              </RadioGroup>
            </Stack>
          </Popover.Content>
        </Popover.Root>
      </Inline>

      <Table density={density} aria-label="Projects" style={{ width: "100%" }}>
        <thead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Owner</TableHeaderCell>
            <TableHeaderCell>Last updated</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {[...projects].sort(compare[order]).map((project) => (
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
  );
}
