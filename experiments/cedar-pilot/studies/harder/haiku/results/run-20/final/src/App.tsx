import type { MouseEvent } from "react";
import "./app.css";
import { WORKSPACE_NAME } from "./data";
import BillingPage from "./pages/BillingPage";
import MembersPage from "./pages/MembersPage";
import { type Route, useRoute } from "./routing";

const NAV_ITEMS: { to: Route; label: string }[] = [
  { to: "/members", label: "Members" },
  { to: "/billing", label: "Billing" },
];

export default function App() {
  const [route, navigate] = useRoute();

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, to: Route) => {
    // Let the browser handle modified clicks (new tab, new window, etc.).
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-workspace">{WORKSPACE_NAME}</p>
        <nav className="app-nav" aria-label="Workspace">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.to}
              href={item.to}
              aria-current={route === item.to ? "page" : undefined}
              onClick={(event) => handleNavClick(event, item.to)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <main>{route === "/billing" ? <BillingPage /> : <MembersPage />}</main>
    </div>
  );
}
