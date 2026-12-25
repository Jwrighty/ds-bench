import { Toast } from "@jwrighty/cedar-react";
import { ProfileSettings } from "./ProfileSettings";
import "./app.css";

export default function App() {
  return (
    <Toast.Provider>
      <ProfileSettings />
      <Toast.Region />
    </Toast.Provider>
  );
}
