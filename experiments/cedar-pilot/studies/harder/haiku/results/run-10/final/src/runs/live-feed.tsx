import { Heading } from "@jwrighty/cedar-react";

import { RunDetails } from "./run-details";
import { RunsFilterBar } from "./runs-filter-bar";
import { RunsTable } from "./runs-table";
import "./runs-feed.css";

export function LiveFeed() {
  return (
    <section className="runs-feed" aria-labelledby="runs-feed-title">
      <Heading id="runs-feed-title" level={1} size="md">
        Live feed
      </Heading>
      <RunsFilterBar />
      <RunsTable />
      <RunDetails />
    </section>
  );
}
