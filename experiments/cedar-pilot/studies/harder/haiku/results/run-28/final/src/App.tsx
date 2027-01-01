import { useEffect } from "react";
import { BillingPage } from "./BillingPage";
import { MembersPage } from "./MembersPage";
import { Shell } from "./Shell";
import { useRoute } from "./router";

const SCREENS = {
  members: { title: "Members", Page: MembersPage },
  billing: { title: "Billing", Page: BillingPage },
} as const;

export default function App() {
  const route = useRoute();
  const { title, Page } = SCREENS[route];

  useEffect(() => {
    document.title = `${title} · Northwind Research`;
  }, [title]);

  return (
    <Shell route={route} title={title}>
      <Page />
    </Shell>
  );
}
