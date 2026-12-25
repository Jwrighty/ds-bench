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
type SortOrder = "name" | "updated";

type Project = {
  id: string;
  name: string;
  owner: string;
  updatedAt: string; // ISO date, kept in memory
};

const projects: Project[] = [
  { id: "p1", name: "Atlas migration", owner: "Priya Nair", updatedAt: "2026-12-22" },
  { id: "p2", name: "Billing revamp", owner: "Tom Okafor", updatedAt: "2026-11-30" },
  { id: "p3", name: "Customer onboarding", owner: "Lena Fischer", updatedAt: "2026-12-18" },
  { id: "p4", name: "Data warehouse", owner: "Sam Rivera", updatedAt: "2026-10-05" },
  { id: "p5", name: "Mobile app refresh", owner: "Ana Costa", updatedAt: "2026-12-24" },
  { id: "p6", name: "Status page", owner: "Kwame Mensah", updatedAt: "2026-09-14" },
];

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function App() {
  const [density, setDensity] = useState<Density>("comfortable");
  const [order, setOrder] = useState<SortOrder>("name");

  const visibleProjects = useMemo(() => {
    const sorted = [...projects];
    if (order === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    return sorted;
  }, [order]);

  return (
    <Stack gap="lg">
      <Inline gap="md">
        <Heading level={1} size="lg">
          Projects
        </Heading>
        <Popover.Root>
          <Popover.Trigger variant="secondary">View options</Popover.Trigger>
          <Popover.Content aria-label="View options">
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
                onChange={(value) => setOrder(value as SortOrder)}
              >
                <Radio value="name">By name</Radio>
                <Radio value="updated">Most recently updated</Radio>
              </RadioGroup>
            </Stack>
          </Popover.Content>
        </Popover.Root>
      </Inline>

      <Table density={density}>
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
              <TableCell>
                {dateFormatter.format(new Date(project.updatedAt + "T00:00:00"))}
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
