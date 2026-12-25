import { useState } from "react";
import { Box, Toast } from "@jwrighty/cedar-react";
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
  // The saved profile. There is no backend, so it lasts until the page reloads.
  const [profile, setProfile] = useState(INITIAL_PROFILE);

  return (
    <Toast.Provider>
      <Box as="main" padding="lg" className="settings-page">
        <ProfileSettings profile={profile} onSave={setProfile} />
      </Box>
      <Toast.Region />
    </Toast.Provider>
  );
}
