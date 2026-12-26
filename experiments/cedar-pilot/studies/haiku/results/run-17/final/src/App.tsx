import "./App.css";
import { Box, Heading, Inline, Stack, Stat } from "@jwrighty/cedar-react";
import { weeklyKpis } from "./kpis";

const directionFor = {
  good: "positive",
  bad: "negative",
  neutral: "neutral",
} as const;

export default function App() {
  return (
    <Box padding="lg">
      <Stack gap="lg">
        <Heading level={1} size="lg">
          Weekly overview
        </Heading>

        <Inline as="section" gap="md" aria-label="Key metrics this week">
          {weeklyKpis.map((kpi) => (
            <div key={kpi.id} className="kpi-tile">
              <Stat
                label={kpi.name}
                value={kpi.value}
                delta={{
                  direction: directionFor[kpi.sentiment],
                  value: `${kpi.change} (${kpi.sentiment})`,
                }}
              />
            </div>
          ))}
        </Inline>
      </Stack>
    </Box>
  );
}
