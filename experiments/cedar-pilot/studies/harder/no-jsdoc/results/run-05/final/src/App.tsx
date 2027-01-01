import { Heading, Stack, Text } from "@jwrighty/cedar-react";
import { PortalPreview } from "./PortalPreview";
import "./App.css";

export default function App() {
  return (
    // No data-theme here: light is the default, and only the preview opts out.
    <main className="appearance">
      <Stack gap="lg" className="appearance-content">
        <Stack gap="md">
          <Heading level={1}>Portal appearance</Heading>
          <Text>
            See what your customers will get before you switch the customer
            portal to dark. The preview below works like the real portal, and
            nothing you do in it affects real projects.
          </Text>
        </Stack>
        <PortalPreview />
      </Stack>
    </main>
  );
}
