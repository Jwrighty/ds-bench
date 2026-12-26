import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Heading,
  Inline,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

export type Invite = {
  id: string;
  email: string;
  sendWelcomeEmail: boolean;
  canInviteOthers: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

export default function InviteTeammate() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [canInviteOthers, setCanInviteOthers] = useState(false);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [lastSent, setLastSent] = useState<string | undefined>(undefined);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = email.trim();
    if (trimmed === "") {
      setEmailError("Enter an email address.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError("Enter a valid email address, such as name@company.com.");
      return;
    }

    const invite: Invite = {
      id: crypto.randomUUID(),
      email: trimmed,
      sendWelcomeEmail,
      canInviteOthers,
    };
    setInvites((previous) => [invite, ...previous]);
    setLastSent(trimmed);

    // Clear the form for the next person, back to the defaults.
    setEmail("");
    setEmailError(undefined);
    setSendWelcomeEmail(true);
    setCanInviteOthers(false);
  }

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={1} size="lg">
          Invite a teammate
        </Heading>
        <Text tone="muted">
          Invite one person at a time. Nothing is sent until you press Send
          invite.
        </Text>
      </Stack>

      <Stack as="form" gap="lg" noValidate onSubmit={handleSubmit}>
        <TextField
          label="Email address"
          type="email"
          placeholder="name@company.com"
          autoComplete="off"
          value={email}
          onChange={(value) => {
            setEmail(value);
            if (emailError) setEmailError(undefined);
          }}
          isRequired
          isInvalid={emailError !== undefined}
          errorMessage={emailError}
        />
        <Checkbox isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
          Send a welcome email
        </Checkbox>
        <Checkbox isSelected={canInviteOthers} onChange={setCanInviteOthers}>
          Allow them to invite other people
        </Checkbox>
        <Inline gap="sm">
          <Button type="submit" variant="primary">
            Send invite
          </Button>
        </Inline>
      </Stack>

      {lastSent !== undefined && (
        <Text role="status">Invite sent to {lastSent}.</Text>
      )}

      {invites.length > 0 && (
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Invited
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack as="ul" gap="md">
              {invites.map((invite) => (
                <li key={invite.id}>
                  <Stack gap="none">
                    <Text>{invite.email}</Text>
                    <Text tone="muted">
                      Welcome email: {yesNo(invite.sendWelcomeEmail)} · Can
                      invite others: {yesNo(invite.canInviteOthers)}
                    </Text>
                  </Stack>
                </li>
              ))}
            </Stack>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
