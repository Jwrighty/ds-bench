import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Popover, Radio, RadioGroup, Stack } from "@jwrighty/cedar-react";

export type Density = "comfortable" | "compact";
export type Order = "name" | "updated";

interface ViewOptionsProps {
  density: Density;
  order: Order;
  onDensityChange: (density: Density) => void;
  onOrderChange: (order: Order) => void;
}

/* Wide enough for the options to sit in the margin beside the 40rem page. */
const roomBesideList = window.matchMedia("(min-width: 64rem)");

function subscribe(onChange: () => void) {
  roomBesideList.addEventListener("change", onChange);
  return () => roomBesideList.removeEventListener("change", onChange);
}

export function ViewOptions({ density, order, onDensityChange, onOrderChange }: ViewOptionsProps) {
  const [isOpen, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLElement>(null);
  const isBeside = useSyncExternalStore(subscribe, () => roomBesideList.matches);

  // A non-modal popover leaves the list readable and usable, but React Aria
  // then only closes it on Escape or when focus moves to another control.
  // Pressing on plain page content has to be handled here.
  useEffect(() => {
    if (!isOpen) return;
    function closeOnOutsidePress(event: PointerEvent) {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsidePress, true);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress, true);
  }, [isOpen]);

  return (
    <Popover.Root isOpen={isOpen} onOpenChange={setOpen}>
      <Popover.Trigger ref={triggerRef} variant="secondary">
        View options
      </Popover.Trigger>
      <Popover.Content
        ref={popoverRef}
        isNonModal
        // Focus moving to the trigger must not close the popover first,
        // or the same press would reopen it.
        shouldCloseOnInteractOutside={(element) => !triggerRef.current?.contains(element)}
        placement={isBeside ? "right top" : "bottom end"}
        size="sm"
      >
        {/* React Aria omits the dialog role on non-modal popovers. */}
        <div role="dialog" aria-label="View options">
          <Stack gap="lg">
            <RadioGroup
              label="Row spacing"
              value={density}
              onChange={(value) => onDensityChange(value as Density)}
            >
              <Radio value="comfortable" autoFocus={density === "comfortable"}>
                Comfortable
              </Radio>
              <Radio value="compact" autoFocus={density === "compact"}>
                Compact
              </Radio>
            </RadioGroup>
            <RadioGroup
              label="Order"
              value={order}
              onChange={(value) => onOrderChange(value as Order)}
            >
              <Radio value="name">Name</Radio>
              <Radio value="updated">Recently updated</Radio>
            </RadioGroup>
          </Stack>
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}
