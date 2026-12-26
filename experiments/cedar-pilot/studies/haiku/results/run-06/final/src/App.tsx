import { useState } from "react";
import { Toast } from "@jwrighty/cedar-react";
import { SettingsForm } from "./settings/SettingsForm";
import type { ProfileSettings } from "./settings/validation";

const INITIAL_SETTINGS: ProfileSettings = {
  displayName: "Priya Raman",
  contactEmail: "priya@example.com",
  digest: "weekly",
  emailVisibleToTeammates: true,
};

export default function App() {
  // In-memory store standing in for a backend.
  const [saved, setSaved] = useState<ProfileSettings>(INITIAL_SETTINGS);

  return (
    <Toast.Provider>
      <main>
        <SettingsForm saved={saved} onSave={setSaved} />
      </main>
      <Toast.Region />
    </Toast.Provider>
  );
}
