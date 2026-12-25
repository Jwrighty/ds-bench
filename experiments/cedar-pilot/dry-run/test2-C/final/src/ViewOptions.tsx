import { useSyncExternalStore } from "react";
import { Popover, Radio, RadioGroup, Stack } from "@jwrighty/cedar-react";

export type Density = "comfortable" | "compact";
export type Order = "name" | "updated";

export interface ViewSettings {
  density: Density;
  order: Order;
}

/** Wide enough for the options to sit in the page margin, clear of the list. */
const MARGIN_QUERY = "(min-width: 68rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MARGIN_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const hasMargin = () => window.matchMedia(MARGIN_QUERY).matches;

interface ViewOptionsProps {
  settings: ViewSettings;
  onChange: (settings: ViewSettings) => void;
}

export function ViewOptions({ settings, onChange }: ViewOptionsProps) {
  const placement = useSyncExternalStore(subscribe, hasMargin) ? "right top" : "bottom end";

  return (
    <Popover.Root>
      <Popover.Trigger variant="secondary">View options</Popover.Trigger>
      <Popover.Content aria-label="View options" placement={placement} size="sm">
        <Stack gap="md">
          <RadioGroup
            label="Row spacing"
            value={settings.density}
            onChange={(density) => onChange({ ...settings, density: density as Density })}
          >
            <Radio value="comfortable">Comfortable</Radio>
            <Radio value="compact">Compact</Radio>
          </RadioGroup>
          <RadioGroup
            label="Order"
            value={settings.order}
            onChange={(order) => onChange({ ...settings, order: order as Order })}
          >
            <Radio value="name">Name</Radio>
            <Radio value="updated">Recently updated</Radio>
          </RadioGroup>
        </Stack>
      </Popover.Content>
    </Popover.Root>
  );
}
