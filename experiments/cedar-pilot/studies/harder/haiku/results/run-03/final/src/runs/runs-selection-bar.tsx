import { Button } from "@jwrighty/cedar-react";

interface RunsSelectionBarProps {
  count: number;
  onFlag: () => void;
  onClear: () => void;
}

/** Shown above the table while one or more runs are selected. */
export function RunsSelectionBar({ count, onFlag, onClear }: RunsSelectionBarProps) {
  return (
    <div
      className="runs-selection-bar"
      role="region"
      aria-label="Selected runs"
      data-testid="runs-selection-bar"
    >
      <span className="runs-selection-bar__count" role="status">
        {count} selected
      </span>
      <Button variant="primary" size="sm" onPress={onFlag}>
        Flag selected
      </Button>
      <Button variant="secondary" size="sm" onPress={onClear}>
        Clear selection
      </Button>
    </div>
  );
}
