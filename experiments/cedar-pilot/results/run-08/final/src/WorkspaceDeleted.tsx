import { useEffect, useRef } from "react";
import { Heading, Stack, Text } from "@jwrighty/cedar-react";

export function WorkspaceDeleted({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // The button that opened the dialog is gone, so move focus to the outcome.
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div ref={ref} tabIndex={-1} role="status" className="deleted-message">
      <Stack gap="sm">
        <Heading level={1}>Workspace deleted</Heading>
        <Text>{name} and its projects have been deleted. Its members no longer have access.</Text>
      </Stack>
    </div>
  );
}
