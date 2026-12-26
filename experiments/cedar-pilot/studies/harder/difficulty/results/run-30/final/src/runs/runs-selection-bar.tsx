import { Button, Inline, Text } from "@jwrighty/cedar-react";

export function RunsSelectionBar({
  count,
  onFlag,
  onClear,
}: {
  count: number;
  onFlag: () => void;
  onClear: () => void;
}) {
  return (
    // Always rendered, so the rows don't shift when the first run is selected
    // and screen readers hear the count change.
    <Inline gap="md" className="runs-selection-bar">
      <Text as="span" role="status">
        {count > 0 ? `${count} selected` : ""}
      </Text>
      {count > 0 ? (
        <>
          <Button size="sm" onPress={onFlag}>
            Flag selected
          </Button>
          <Button size="sm" variant="secondary" onPress={onClear}>
            Clear selection
          </Button>
        </>
      ) : null}
    </Inline>
  );
}
