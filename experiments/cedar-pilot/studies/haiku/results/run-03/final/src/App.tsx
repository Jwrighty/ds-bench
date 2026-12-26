import { Toast } from "@jwrighty/cedar-react";
import ProfileSettingsScreen from "./ProfileSettingsScreen";

export default function App() {
  return (
    <Toast.Provider>
      <Toast.Region />
      <main>
        <ProfileSettingsScreen />
      </main>
    </Toast.Provider>
  );
}
