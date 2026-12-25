import { useSyncExternalStore } from "react";
import { Popover, Radio, RadioGroup, Stack } from "@jwrighty/cedar-react";

export type Density = "comfortable" | "compact";
export type Order = "name" | "recent";

// Wide enough for the options to sit beside the list (see .project-page).
const roomBesideList = window.matchMedia("(min-width: 56rem)");

function subscribe(onChange: () => void) {
  roomBesideList.addEventListener("change", onChange);
  return () => roomBesideList.removeEventListener("change", onChange);
}

interface ViewOptionsProps {
  density: Density;
  onDensityChange: (density: Density) => void;
  order: Order;
  onOrderChange: (order: Order) => void;
}

export function ViewOptions({ density, onDensityChange, order, onOrderChange }: ViewOptionsProps) {
  const isWide = useSyncExternalStore(subscribe, () => roomBesideList.matches);

  return (
    <Popover.Root>
      <Popover.Trigger variant="secondary">View options</Popover.Trigger>
      {/* Opens beside the list, so the rows stay readable while choosing. */}
      <Popover.Content
        aria-label="View options"
        size="sm"
        placement={isWide ? "right top" : "bottom end"}
      >
        <Stack gap="lg">
          <RadioGroup
            label="Row spacing"
            value={density}
            onChange={(value) => onDensityChange(value as Density)}
          >
            <Radio value="comfortable">Comfortable</Radio>
            <Radio value="compact">Compact</Radio>
          </RadioGroup>
          <RadioGroup
            label="Order"
            value={order}
            onChange={(value) => onOrderChange(value as Order)}
          >
            <Radio value="name">By name</Radio>
            <Radio value="recent">Recently updated</Radio>
          </RadioGroup>
        </Stack>
      </Popover.Content>
    </Popover.Root>
  );
}
