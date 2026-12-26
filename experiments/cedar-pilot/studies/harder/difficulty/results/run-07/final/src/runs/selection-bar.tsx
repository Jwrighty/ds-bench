import { Button, Text } from "@jwrighty/cedar-react";

/**
 * The count and bulk actions for the selected runs. Always rendered, so rows
 * don't jump when the first one is selected.
 */
export function SelectionBar({
  count,
  onFlag,
  onClear,
}: {
  count: number;
  onFlag: () => void;
  onClear: () => void;
}) {
  return (
    <div className="runs-selection-bar">
      <span role="status">
        {count > 0 ? <Text>{count} selected</Text> : null}
      </span>
      {count > 0 ? (
        <>
          <Button size="sm" onPress={onFlag}>
            Flag selected
          </Button>
          <Button variant="secondary" size="sm" onPress={onClear}>
            Clear selection
          </Button>
        </>
      ) : null}
    </div>
  );
}
