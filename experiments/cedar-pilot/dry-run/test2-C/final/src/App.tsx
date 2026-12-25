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

export default function App() {
  const [settings, setSettings] = useState<ViewSettings>({
    density: "comfortable",
    order: "name",
  });
  const { density, order } = settings;
  const rows = [...projects].sort(compare[order]);

  return (
    <Stack as="main" gap="lg" className="projects">
      <Inline className="projects-header">
        <Heading level={1} id="projects-heading">
          Projects
        </Heading>
        <ViewOptions settings={settings} onChange={setSettings} />
      </Inline>
      {/* Cedar cells default to comfortable and override the table, so each one needs density. */}
      <Table density={density} className="projects-table" aria-labelledby="projects-heading">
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
