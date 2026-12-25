import { useSyncExternalStore } from "react";
import { Popover, Radio, RadioGroup, Stack } from "@jwrighty/cedar-react";

export type Density = "comfortable" | "compact";
export type Order = "name" | "updated";

export interface ViewSettings {
  density: Density;
  order: Order;
}

// Wide enough for the options to sit in the margin beside the page column.
// Keep in step with the column width in App.css.
const HAS_SIDE_MARGIN = "(min-width: 68rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(HAS_SIDE_MARGIN);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface ViewOptionsProps {
  settings: ViewSettings;
  onChange: (settings: ViewSettings) => void;
}

export function ViewOptions({ settings, onChange }: ViewOptionsProps) {
  const hasSideMargin = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(HAS_SIDE_MARGIN).matches,
  );

  return (
    <Popover.Root>
      <Popover.Trigger variant="secondary">View options</Popover.Trigger>
      {/* Beside the button where there is room, so the list stays uncovered. */}
      <Popover.Content
        aria-label="View options"
        size="sm"
        placement={hasSideMargin ? "end top" : "bottom end"}
      >
        <Stack gap="lg">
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
