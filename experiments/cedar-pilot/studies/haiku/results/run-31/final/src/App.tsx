import { useState } from "react";
import { Toast } from "@jwrighty/cedar-react";
import { ProfileSettings } from "./ProfileSettings";
import { initialProfile, type Profile } from "./profile";

export default function App() {
  // In-memory only: this is the saved profile. Edits in ProfileSettings
  // reach it only when the person saves a valid form.
  const [savedProfile, setSavedProfile] = useState<Profile>(initialProfile);

  return (
    <Toast.Provider>
      <main style={{ maxWidth: 560, margin: "3rem auto", padding: "0 1.5rem" }}>
        <ProfileSettings
          savedProfile={savedProfile}
          onSave={setSavedProfile}
        />
      </main>
      <Toast.Region />
    </Toast.Provider>
  );
}
