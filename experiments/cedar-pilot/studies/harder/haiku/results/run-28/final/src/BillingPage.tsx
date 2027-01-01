import { Stat } from "@jwrighty/cedar-react";
import { BILLING } from "./data";

export function BillingPage() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
        gap: "1rem",
      }}
    >
      <Stat label="Plan" value={BILLING.plan} />
      <Stat label="Monthly price" value={BILLING.monthlyPrice} />
      <Stat label="Next invoice" value={BILLING.nextInvoiceDate} />
    </div>
  );
}
