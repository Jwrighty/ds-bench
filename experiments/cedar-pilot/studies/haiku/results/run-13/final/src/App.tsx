import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

type Invite = {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInviteOthers: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function describeChoices(invite: Invite): string {
  const welcome = invite.sendWelcomeEmail
    ? "Welcome email sent"
    : "No welcome email";
  const invites = invite.canInviteOthers
    ? "Can invite others"
    : "Cannot invite others";
  return `${welcome} · ${invites}`;
}

export default function App() {
  // Form state: nothing is sent or changed until "Send invite" is pressed.
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [canInviteOthers, setCanInviteOthers] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // In-memory record of invites sent during this session (newest first).
  const [invites, setInvites] = useState<Invite[]>([]);
  const [nextId, setNextId] = useState(1);

  function handleSend() {
    const trimmed = email.trim();

    if (trimmed === "") {
      setEmailError("Enter an email address.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError("Enter a valid email address, such as name@example.com.");
      return;
    }

    const invite: Invite = {
      id: nextId,
      email: trimmed,
      sendWelcomeEmail,
      canInviteOthers,
    };

    setInvites((previous) => [invite, ...previous]);
    setNextId((previous) => previous + 1);

    // Clear the form, back to its defaults, ready for the next person.
    setEmail("");
    setSendWelcomeEmail(true);
    setCanInviteOthers(false);
    setEmailError(null);
  }

  const latest = invites[0];

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={1}>Invite a teammate</Heading>
        <Text tone="muted">
          Invite one person at a time. Nothing is sent until you press Send
          invite.
        </Text>
      </Stack>

      <Card>
        <CardHeader>
          <Heading level={2} size="sm">
            New invite
          </Heading>
        </CardHeader>
        <CardBody>
          <Stack gap="md">
            <TextField
              label="Email address"
              type="email"
              placeholder="name@example.com"
              isRequired
              value={email}
              onChange={(value) => {
                setEmail(value);
                if (emailError) setEmailError(null);
              }}
              isInvalid={emailError !== null}
              errorMessage={emailError ?? undefined}
            />
            <Checkbox
              isSelected={sendWelcomeEmail}
              onChange={setSendWelcomeEmail}
            >
              Send a welcome email
            </Checkbox>
            <Checkbox
              isSelected={canInviteOthers}
              onChange={setCanInviteOthers}
            >
              Allow them to invite other people
            </Checkbox>
          </Stack>
        </CardBody>
        <CardFooter>
          <Button variant="primary" onPress={handleSend}>
            Send invite
          </Button>
        </CardFooter>
      </Card>

      {latest && (
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Invite sent
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack gap="sm">
              <Text>
                Invited <strong>{latest.email}</strong>.
              </Text>
              <Text tone="muted">{describeChoices(latest)}</Text>
            </Stack>
          </CardBody>
        </Card>
      )}

      {invites.length > 1 && (
        <Stack gap="sm">
          <Heading level={2} size="sm">
            Invited this session
          </Heading>
          <Stack as="ul" gap="sm">
            {invites.map((invite) => (
              <li key={invite.id}>
                <Text>{invite.email}</Text>{" "}
                <Text tone="muted">— {describeChoices(invite)}</Text>
              </li>
            ))}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
