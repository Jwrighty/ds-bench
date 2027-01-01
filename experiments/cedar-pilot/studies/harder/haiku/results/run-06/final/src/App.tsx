import { Toast } from "@jwrighty/cedar-react";

import { LiveFeed } from "./runs/live-feed";

export default function App() {
  return (
    <Toast.Provider>
      <main className="dashboard-content">
        <LiveFeed />
      </main>
      <Toast.Region />
    </Toast.Provider>
  );
}
