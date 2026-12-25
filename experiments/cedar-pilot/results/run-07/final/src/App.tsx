import { Box, Heading, Stack } from "@jwrighty/cedar-react";
import { KpiTiles, type Kpi } from "./KpiTiles";

const kpis: Kpi[] = [
  {
    name: "Active users",
    value: "1,284",
    change: { trend: "up", amount: "8%" },
    sentiment: "positive",
  },
  {
    name: "Failed jobs",
    value: "17",
    change: { trend: "up", amount: "5" },
    sentiment: "negative",
  },
  {
    name: "Median response time",
    value: "412 ms",
    change: { trend: "flat" },
    sentiment: "neutral",
  },
];

export default function App() {
  return (
    <Box as="main" padding="lg">
      <Stack gap="lg">
        <Heading level={1}>Weekly overview</Heading>
        <KpiTiles kpis={kpis} />
      </Stack>
    </Box>
  );
}
