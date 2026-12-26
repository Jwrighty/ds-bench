import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { KpiTiles } from "./KpiTiles";
import { weeklyKpis } from "./kpis";

export default function App() {
  return (
    <Stack gap="lg" style={{ padding: "2rem", maxWidth: "72rem", margin: "0 auto" }}>
      <Stack gap="sm">
        <Heading level={1}>Weekly overview</Heading>
        <Text>Is anything off this week?</Text>
      </Stack>
      <KpiTiles kpis={weeklyKpis} />
    </Stack>
  );
}
