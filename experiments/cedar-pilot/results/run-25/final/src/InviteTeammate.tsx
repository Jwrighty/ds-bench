import { useRef, useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Card,
  Checkbox,
  Heading,
  Inline,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

type Invite = {
  email: string;
  sendWelcomeEmail: boolean;
  canInvite: boolean;
};

const emptyInvite: Invite = {
  email: "",
  sendWelcomeEmail: true,
  canInvite: false,
};

export default function InviteTeammate() {
  const [draft, setDraft] = useState<Invite>(emptyInvite);
  const [sent, setSent] = useState<Invite | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  // The browser only fires submit once the required and email checks pass.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // No backend yet: the invite is only held in memory.
    setSent(draft);
    setDraft(emptyInvite);
    emailRef.current?.focus();
  }

  return (
    <Box as="main" padding="lg" className="invite">
      <Stack gap="lg">
        <Heading level={1}>Invite a teammate</Heading>

        <Card padding="lg">
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextField
                ref={emailRef}
                label="Email address"
                type="email"
                name="email"
                autoComplete="off"
                isRequired
                value={draft.email}
                onChange={(email) => setDraft({ ...draft, email })}
              />
              <Checkbox
                isSelected={draft.sendWelcomeEmail}
                onChange={(sendWelcomeEmail) =>
                  setDraft({ ...draft, sendWelcomeEmail })
                }
              >
                Send them a welcome email
              </Checkbox>
              <Checkbox
                isSelected={draft.canInvite}
                onChange={(canInvite) => setDraft({ ...draft, canInvite })}
              >
                Allow them to invite other people
              </Checkbox>
              <Inline>
                <Button type="submit">Send invite</Button>
              </Inline>
            </Stack>
          </form>
        </Card>

        {/* Stays mounted so screen readers announce each new confirmation. */}
        <div role="status">
          {sent && (
            <Card padding="lg">
              <Stack gap="sm">
                <Heading level={2} size="md">
                  Invite sent to {sent.email}
                </Heading>
                <Text>Welcome email: {sent.sendWelcomeEmail ? "Yes" : "No"}</Text>
                <Text>Can invite other people: {sent.canInvite ? "Yes" : "No"}</Text>
              </Stack>
            </Card>
          )}
        </div>
      </Stack>
    </Box>
  );
}
