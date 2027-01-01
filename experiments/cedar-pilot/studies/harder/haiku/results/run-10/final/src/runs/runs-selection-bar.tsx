import { Button } from "@jwrighty/cedar-react";

interface RunsSelectionBarProps {
  count: number;
  onFlag: () => void;
  onClear: () => void;
}

/** Shown only while at least one run on screen is selected. */
export function RunsSelectionBar({
  count,
  onFlag,
  onClear,
}: RunsSelectionBarProps) {
  if (count === 0) return null;

  return (
    <div className="runs-selection-bar" data-testid="runs-selection-bar">
      <span className="runs-selection-bar__count" role="status">
        {count} {count === 1 ? "run" : "runs"} selected
      </span>
      <div className="runs-selection-bar__actions">
        <Button variant="primary" size="sm" onPress={onFlag}>
          Flag selected
        </Button>
        <Button variant="secondary" size="sm" onPress={onClear}>
          Clear selection
        </Button>
      </div>
    </div>
  );
}
