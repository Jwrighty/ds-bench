import { useState } from "react";
import { Box, Card, Heading, Stack, Text, Toast } from "@jwrighty/cedar-react";
import { ProfileSettingsForm } from "./ProfileSettingsForm";
import type { Profile } from "./profile";
import "./App.css";

const INITIAL_PROFILE: Profile = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  isEmailVisible: true,
};

export default function App() {
  // The saved profile, held in memory because there is no backend.
  const [profile, setProfile] = useState(INITIAL_PROFILE);

  return (
    <Toast.Provider>
      <Box as="main" padding="lg" className="settings-page">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>Profile settings</Heading>
            <Text tone="muted">Changes apply when you save.</Text>
          </Stack>
          <Card padding="xl">
            <ProfileSettingsForm profile={profile} onSave={setProfile} />
          </Card>
        </Stack>
      </Box>
      <Toast.Region />
    </Toast.Provider>
  );
}
