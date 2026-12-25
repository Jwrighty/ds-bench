import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { KpiTiles, type Kpi } from "./KpiTiles";
import "./App.css";

const kpis: Kpi[] = [
  { name: "Active users", value: "1,284", change: "Up 8%", sentiment: "positive" },
  { name: "Failed jobs", value: "17", change: "Up 5", sentiment: "negative" },
  { name: "Median response time", value: "412 ms", change: "No change", sentiment: "neutral" },
];

export default function App() {
  return (
    <Stack as="main" gap="lg" className="overview">
      <Stack gap="sm">
        <Heading level={1}>Weekly overview</Heading>
        <Text>Changes are compared with last week.</Text>
      </Stack>
      <KpiTiles kpis={kpis} />
    </Stack>
  );
}
