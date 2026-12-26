import { Stat } from "@jwrighty/cedar-react";

const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoice: { iso: "2027-01-01", label: "1 January 2027" },
};

export function BillingScreen() {
  return (
    <div className="stats">
      <Stat label="Plan" value={billing.plan} />
      <Stat label="Monthly price" value={billing.monthlyPrice} />
      <Stat
        label="Next invoice"
        value={<time dateTime={billing.nextInvoice.iso}>{billing.nextInvoice.label}</time>}
      />
    </div>
  );
}
