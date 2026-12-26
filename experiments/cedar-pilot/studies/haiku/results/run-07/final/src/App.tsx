import { Heading } from "@jwrighty/cedar-react";
import { KpiTiles } from "./components/KpiTiles";

export default function App() {
  return (
    <main style={{ padding: "2rem" }}>
      <Heading>Weekly overview</Heading>
      <KpiTiles />
    </main>
  );
}
