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

export interface Invite {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInviteOthers: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (trimmed === "") {
    return "Enter an email address.";
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Enter a valid email address, such as name@company.com.";
  }
  return undefined;
}

export function InviteTeammate() {
  // Form state: nothing leaves this form until "Send invite" is pressed.
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [canInviteOthers, setCanInviteOthers] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  // In-memory record of invitations sent during this session.
  const [invites, setInvites] = useState<Invite[]>([]);
  const [nextId, setNextId] = useState(1);

  const emailError = validateEmail(email);
  const visibleEmailError = showErrors ? emailError : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowErrors(true);
    if (emailError) {
      return;
    }

    setInvites((current) => [
      {
        id: nextId,
        email: email.trim(),
        sendWelcomeEmail,
        canInviteOthers,
      },
      ...current,
    ]);
    setNextId((id) => id + 1);

    // Clear the form for the next person, restoring the defaults.
    setEmail("");
    setSendWelcomeEmail(true);
    setCanInviteOthers(false);
    setShowErrors(false);
  }

  return (
    <Stack gap="lg">
      <Heading level={1} size="xl">
        Invite a teammate
      </Heading>

      <Card>
        <CardHeader>
          <Heading level={2} size="sm">
            New invite
          </Heading>
        </CardHeader>

        <CardBody>
          <Stack as="form" gap="lg" onSubmit={handleSubmit} noValidate>
            <Stack gap="lg">
              <TextField
                label="Email address"
                type="email"
                name="email"
                autoComplete="off"
                placeholder="name@company.com"
                isRequired
                value={email}
                onChange={setEmail}
                isInvalid={visibleEmailError !== undefined}
                errorMessage={visibleEmailError}
              />

              <Checkbox isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
                Send a welcome email
              </Checkbox>

              <Checkbox isSelected={canInviteOthers} onChange={setCanInviteOthers}>
                Allow them to invite other people
              </Checkbox>
            </Stack>

            <Inline gap="sm">
              <Button type="submit" variant="primary">
                Send invite
              </Button>
            </Inline>
          </Stack>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <Heading level={2} size="sm">
            Invites sent this session
          </Heading>
        </CardHeader>
        <CardBody>
          {invites.length === 0 ? (
            <Text tone="muted">No invites sent yet.</Text>
          ) : (
            <Stack as="ul" gap="md">
              {invites.map((invite) => (
                <li key={invite.id}>
                  <Stack gap="sm">
                    <Text weight="semibold">{invite.email}</Text>
                    <Text tone="muted">
                      Welcome email: {invite.sendWelcomeEmail ? "Yes" : "No"}
                      {" · "}
                      Can invite others: {invite.canInviteOthers ? "Yes" : "No"}
                    </Text>
                  </Stack>
                </li>
              ))}
            </Stack>
          )}
        </CardBody>
      </Card>
    </Stack>
  );
}
