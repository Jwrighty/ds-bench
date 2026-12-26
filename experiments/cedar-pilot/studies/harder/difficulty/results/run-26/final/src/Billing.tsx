import { Stat } from "@jwrighty/cedar-react";

export default function Billing() {
  return (
    <div className="billing-grid">
      <Stat label="Plan" value="Team" />
      <Stat label="Monthly price" value="£240" />
      <Stat label="Next invoice" value={<time dateTime="2027-01-01">1 January 2027</time>} />
    </div>
  );
}
