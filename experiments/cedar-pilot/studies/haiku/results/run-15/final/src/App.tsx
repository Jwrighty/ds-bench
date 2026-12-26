import { Heading } from "@jwrighty/cedar-react";
import KpiTiles from "./KpiTiles";

export default function App() {
  return (
    <main style={{ padding: "var(--semantic-space-inset-xl)" }}>
      <Heading>Weekly overview</Heading>
      <KpiTiles />
    </main>
  );
}
