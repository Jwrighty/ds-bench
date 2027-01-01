import { BillingScreen, MembersScreen, Shell } from "./screens";
import { useScreen } from "./router";

export default function App() {
  const [screen, navigate] = useScreen();

  return (
    <Shell current={screen} onNavigate={navigate}>
      {screen === "billing" ? <BillingScreen /> : <MembersScreen />}
    </Shell>
  );
}
