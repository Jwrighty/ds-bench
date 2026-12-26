import { Toast } from "@jwrighty/cedar-react";
import { ProfileSettingsForm } from "./settings/ProfileSettingsForm";

export default function App() {
  return (
    <Toast.Provider>
      <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "2rem 1rem" }}>
        <ProfileSettingsForm />
      </main>
      <Toast.Region />
    </Toast.Provider>
  );
}
