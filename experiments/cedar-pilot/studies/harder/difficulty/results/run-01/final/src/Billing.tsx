import { Inline, Stat } from "@jwrighty/cedar-react";

export default function Billing() {
  return (
    <Inline gap="lg">
      <Stat className="stat" label="Plan" value="Team" />
      <Stat className="stat" label="Monthly price" value="£240" />
      <Stat className="stat" label="Next invoice date" value="1 January 2027" />
    </Inline>
  );
}
