import { useMemo, useState } from "react";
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

type Density = "comfortable" | "compact";
type Order = "name" | "recent";

type Project = {
  id: string;
  name: string;
  owner: string;
  /** ISO date (YYYY-MM-DD). */
  updatedOn: string;
};

const PROJECTS: Project[] = [
  { id: "p1", name: "Atlas redesign", owner: "Priya Nair", updatedOn: "2026-12-23" },
  { id: "p2", name: "Billing migration", owner: "Tomas Berg", updatedOn: "2026-12-19" },
  { id: "p3", name: "Customer portal", owner: "Ama Mensah", updatedOn: "2026-12-25" },
  { id: "p4", name: "Data pipeline v2", owner: "Kenji Sato", updatedOn: "2026-11-30" },
  { id: "p5", name: "Mobile onboarding", owner: "Lena Fischer", updatedOn: "2026-12-24" },
  { id: "p6", name: "Support tooling", owner: "Diego Ruiz", updatedOn: "2026-12-10" },
];

// Format in UTC so a date-only string doesn't shift a day in local time zones.
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<Order>("name");

  const rows = useMemo(() => {
    const sorted = [...PROJECTS];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort(
        (a, b) =>
          b.updatedOn.localeCompare(a.updatedOn) || a.name.localeCompare(b.name),
      );
    }
    return sorted;
  }, [order]);

  return (
    <Stack gap="md">
      <Inline gap="md">
        <Heading level={1} size="lg">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary" size="sm">
            View options
          </Popover.Trigger>
          {/* Non-modal: the list stays readable and interactive while options are open. */}
          <Popover.Content aria-label="View options" size="sm" isNonModal>
            <Stack gap="md">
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
                <Radio value="recent">Most recently updated</Radio>
              </RadioGroup>
            </Stack>
          </Popover.Content>
        </Popover.Root>
      </Inline>

      <Table density={density} aria-label="Projects">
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
              <TableCell isNumeric>{formatDate(project.updatedOn)}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
