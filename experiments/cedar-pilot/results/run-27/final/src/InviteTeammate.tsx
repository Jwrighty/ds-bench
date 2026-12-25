import { useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Card,
  Checkbox,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

interface Invite {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInvite: boolean;
}

export default function InviteTeammate() {
  // There is no backend yet, so sent invites are only held in memory.
  const [invites, setInvites] = useState<Invite[]>([]);
  const latest = invites.at(-1);

  function sendInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const invite: Invite = {
      id: invites.length + 1,
      email: String(data.get("email")),
      sendWelcomeEmail: data.has("sendWelcomeEmail"),
      canInvite: data.has("canInvite"),
    };
    setInvites([...invites, invite]);
  }

  return (
    <Box as="main" padding="lg" style={{ maxWidth: "28rem", margin: "0 auto" }}>
      <Stack gap="lg">
        <Heading level={1}>Invite a teammate</Heading>

        {/* Always mounted, so screen readers announce each new confirmation. */}
        <div role="status">
          {latest && (
            <Card padding="lg">
              <Stack gap="sm">
                <Text weight="semibold">Invite sent to {latest.email}</Text>
                <Text>
                  Welcome email: {latest.sendWelcomeEmail ? "Yes" : "No"}
                </Text>
                <Text>
                  Can invite other people: {latest.canInvite ? "Yes" : "No"}
                </Text>
              </Stack>
            </Card>
          )}
        </div>

        {/* A new key after each send gives the next person a fresh form. */}
        <Stack as="form" gap="lg" key={invites.length} onSubmit={sendInvite}>
          <TextField
            label="Email address"
            name="email"
            type="email"
            isRequired
            autoComplete="off"
            autoFocus={invites.length > 0}
            errorMessage={({ validationDetails }) =>
              validationDetails.valueMissing
                ? "Enter an email address."
                : "Enter a valid email address, like name@example.com."
            }
          />
          <Checkbox name="sendWelcomeEmail" defaultSelected>
            Send them a welcome email
          </Checkbox>
          <Checkbox name="canInvite">Allow them to invite other people</Checkbox>
          <Button type="submit">Send invite</Button>
        </Stack>
      </Stack>
    </Box>
  );
}
