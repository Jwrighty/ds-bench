import { Box, Heading, Stack } from "@jwrighty/cedar-react";
import { KpiTiles } from "./KpiTiles";

export default function App() {
  return (
    <Box as="main" padding="lg">
      <Stack gap="lg">
        <Heading level={1}>Weekly overview</Heading>
        <KpiTiles />
      </Stack>
    </Box>
  );
}
