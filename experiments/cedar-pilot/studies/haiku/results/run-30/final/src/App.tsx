import { Toast } from "@jwrighty/cedar-react";
import { ProfileSettings } from "./settings/ProfileSettings";

export default function App() {
  return (
    <Toast.Provider>
      <main style={{ maxWidth: "36rem", margin: "0 auto", padding: "2rem 1rem" }}>
        <ProfileSettings />
      </main>
      <Toast.Region aria-label="Notifications" />
    </Toast.Provider>
  );
}
