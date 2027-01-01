import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";
import "./app.css";

export default function App() {
  return (
    <main className="appearance">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1}>Portal appearance</Heading>
          <Text>
            See what your customers will get before you switch the customer
            portal to dark. Try the preview below. Nothing you do in it changes
            real projects or settings.
          </Text>
        </Stack>
        <PortalPreview />
      </Stack>
    </main>
  );
}
