import { Button } from "@jwrighty/cedar-react";

interface RunsSelectionBarProps {
  count: number;
  onFlag: () => void;
  onClear: () => void;
}

/** Shown while one or more runs on screen are selected. */
export function RunsSelectionBar({ count, onFlag, onClear }: RunsSelectionBarProps) {
  return (
    <div className="runs-selection-bar" data-testid="runs-selection-bar">
      <span role="status" className="runs-selection-bar__count">
        {count} {count === 1 ? "run" : "runs"} selected
      </span>
      <Button size="sm" onPress={onFlag}>
        Flag selected
      </Button>
      <Button variant="secondary" size="sm" onPress={onClear}>
        Clear selection
      </Button>
    </div>
  );
}
