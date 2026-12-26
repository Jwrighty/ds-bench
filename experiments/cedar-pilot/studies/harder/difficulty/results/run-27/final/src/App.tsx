import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import PortalPreview from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    <main className="appearance-page">
      <Stack gap="lg">
        <Stack gap="md">
          <Heading level={1}>Portal appearance</Heading>
          <Text>
            See what your customers will get before you switch the customer
            portal to dark. Try the preview below; nothing you do in it affects
            real projects.
          </Text>
        </Stack>
        <Stack gap="md">
          <Heading level={2} size="md">
            Dark theme preview
          </Heading>
          <PortalPreview />
        </Stack>
      </Stack>
    </main>
  );
}
