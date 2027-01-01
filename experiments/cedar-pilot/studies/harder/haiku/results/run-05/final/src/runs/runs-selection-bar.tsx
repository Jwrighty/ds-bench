import { Button, Text } from "@jwrighty/cedar-react";

interface RunsSelectionBarProps {
  count: number;
  onFlag: () => void;
  onClear: () => void;
}

/** Shown while at least one run is selected. */
export function RunsSelectionBar({ count, onFlag, onClear }: RunsSelectionBarProps) {
  if (count === 0) return null;

  return (
    <div className="runs-selection-bar" data-testid="runs-selection-bar" role="region" aria-label="Selected runs">
      <Text>{count} selected</Text>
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
