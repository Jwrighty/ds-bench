import { Toast } from "@jwrighty/cedar-react";
import SettingsPage from "./SettingsPage";

export default function App() {
  return (
    <Toast.Provider>
      <SettingsPage />
    </Toast.Provider>
  );
}
