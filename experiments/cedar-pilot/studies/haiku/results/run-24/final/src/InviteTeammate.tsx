import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  Heading,
  Stack,
  Switch,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

export interface Invite {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInvite: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

/**
 * Admin screen for inviting one teammate at a time.
 *
 * Nothing is sent until "Send invite" is pressed; until then the form is purely
 * local state. Sent invites are kept in memory for this session only.
 */
export function InviteTeammate() {
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [canInvite, setCanInvite] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [sent, setSent] = useState<Invite[]>([]);

  const trimmed = email.trim();
  const emailError =
    trimmed === ""
      ? "Enter an email address."
      : EMAIL_PATTERN.test(trimmed)
        ? null
        : "Enter a valid email address, such as name@company.com.";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (emailError) return;

    const invite: Invite = {
      id: sent.length + 1,
      email: trimmed,
      sendWelcomeEmail,
      canInvite,
    };
    setSent((previous) => [invite, ...previous]);

    // Clear the form ready for the next person. Choices reset to their defaults.
    setEmail("");
    setSendWelcomeEmail(true);
    setCanInvite(false);
    setAttempted(false);
  }

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Invite a teammate
        </Heading>
        <Text tone="muted">
          Invite one person at a time. Nothing is sent until you press Send invite.
        </Text>
      </Stack>

      <Card padding="lg">
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="lg">
            <TextField
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="name@company.com"
              isRequired
              isInvalid={attempted && emailError !== null}
              errorMessage={emailError ?? undefined}
              autoComplete="off"
            />

            <Switch isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
              Send a welcome email
            </Switch>

            <Switch isSelected={canInvite} onChange={setCanInvite}>
              Allow them to invite other people
            </Switch>

            <div>
              <Button type="submit" variant="primary" size="md">
                Send invite
              </Button>
            </div>
          </Stack>
        </form>
      </Card>

      {sent.length > 0 && (
        <Card padding="lg">
          <Stack gap="md">
            <Heading level={2} size="sm">
              Invites sent
            </Heading>
            {sent.map((invite) => (
              <Stack key={invite.id} gap="sm">
                <Text weight="semibold">{invite.email}</Text>
                <Text size="sm" tone="muted">
                  Welcome email: {yesNo(invite.sendWelcomeEmail)} · Can invite others:{" "}
                  {yesNo(invite.canInvite)}
                </Text>
              </Stack>
            ))}
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
