import { Inline, Stat } from "@jwrighty/cedar-react";

export default function Billing() {
  return (
    <Inline gap="lg">
      <Stat className="billing-stat" label="Plan" value="Team" />
      <Stat className="billing-stat" label="Monthly price" value="£240" />
      <Stat
        className="billing-stat"
        label="Next invoice"
        value={<time dateTime="2027-01-01">1 January 2027</time>}
      />
    </Inline>
  );
}
