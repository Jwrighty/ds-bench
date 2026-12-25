import { useState } from "react";
import {
  Heading,
  Inline,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
} from "@jwrighty/cedar-react";
import { projects, type Project } from "./projects";
import { ViewOptions, type Order, type ViewSettings } from "./ViewOptions";
import "./App.css";

const comparators: Record<Order, (a: Project, b: Project) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function App() {
  const [settings, setSettings] = useState<ViewSettings>({
    density: "comfortable",
    order: "name",
  });
  const sorted = [...projects].sort(comparators[settings.order]);

  return (
    <Stack as="main" gap="lg" className="projects-page">
      <Inline as="header" className="projects-header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <ViewOptions settings={settings} onChange={setSettings} />
      </Inline>
      <Table
        className="projects-table"
        density={settings.density}
        aria-labelledby="projects-heading"
      >
        <thead>
          <TableRow>
            <TableHeaderCell aria-sort={settings.order === "name" ? "ascending" : undefined}>
              Name
            </TableHeaderCell>
            <TableHeaderCell>Owner</TableHeaderCell>
            <TableHeaderCell
              align="end"
              aria-sort={settings.order === "updated" ? "descending" : undefined}
            >
              Last updated
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {sorted.map((project) => (
            <TableRow key={project.id}>
              <TableCell>{project.name}</TableCell>
              <TableCell>{project.owner}</TableCell>
              <TableCell align="end" isNumeric>
                <time dateTime={project.updatedAt}>
                  {dateFormat.format(new Date(project.updatedAt))}
                </time>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </Stack>
  );
}
