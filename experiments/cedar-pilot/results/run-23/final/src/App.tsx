import { useState } from "react";
import { Toast } from "@jwrighty/cedar-react";
import { ProfileSettings } from "./ProfileSettings";
import type { Profile } from "./profile";
import "./app.css";

const INITIAL_PROFILE: Profile = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  isEmailVisible: true,
};

export default function App() {
  // The saved profile. There is no backend yet, so it lasts until reload.
  const [profile, setProfile] = useState(INITIAL_PROFILE);

  return (
    <Toast.Provider>
      <main className="app-page">
        <ProfileSettings profile={profile} onSave={setProfile} />
      </main>
      <Toast.Region />
    </Toast.Provider>
  );
}
