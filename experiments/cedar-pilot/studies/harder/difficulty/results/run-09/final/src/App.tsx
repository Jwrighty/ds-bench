import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import PortalPreview from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    <main className="appearance-page">
      <Stack>
        <Heading level={1}>Portal appearance</Heading>
        <Text>
          See what your customers will get before you switch the customer portal
          to dark. Try the preview below; nothing you do in it changes real
          projects.
        </Text>
        <Heading level={2} size="md">
          Dark theme preview
        </Heading>
        <PortalPreview />
      </Stack>
    </main>
  );
}
