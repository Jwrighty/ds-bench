import { useState, type FormEvent } from "react";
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
import "./InviteTeammate.css";

export type SentInvite = {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInviteOthers: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_SEND_WELCOME_EMAIL = true;
const DEFAULT_CAN_INVITE_OTHERS = false;

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

export default function InviteTeammate() {
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(DEFAULT_SEND_WELCOME_EMAIL);
  const [canInviteOthers, setCanInviteOthers] = useState(DEFAULT_CAN_INVITE_OTHERS);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sent, setSent] = useState<SentInvite[]>([]);
  const [nextId, setNextId] = useState(1);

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

    setSent((previous) => [
      { id: nextId, email: trimmed, sendWelcomeEmail, canInviteOthers },
      ...previous,
    ]);
    setNextId((previous) => previous + 1);

    // Clear the form for the next person.
    setEmail("");
    setEmailError(null);
    setSendWelcomeEmail(DEFAULT_SEND_WELCOME_EMAIL);
    setCanInviteOthers(DEFAULT_CAN_INVITE_OTHERS);
  }

  const latest = sent[0];

  return (
    <main className="invite-page">
      <Stack gap="lg" className="invite-stack">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Invite a teammate
          </Heading>
          <Text tone="muted">
            Invite one person at a time. Nothing is sent until you press Send invite.
          </Text>
        </Stack>

        <Card>
          <form onSubmit={handleSubmit} noValidate>
            <CardHeader>
              <Heading level={2} size="sm">
                New invite
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="lg">
                <TextField
                  label="Email address"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (emailError) setEmailError(null);
                  }}
                  isRequired
                  validationBehavior="aria"
                  isInvalid={emailError !== null}
                  errorMessage={emailError ?? undefined}
                />
                <Checkbox isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
                  Send a welcome email
                </Checkbox>
                <Checkbox isSelected={canInviteOthers} onChange={setCanInviteOthers}>
                  Allow them to invite other people
                </Checkbox>
              </Stack>
            </CardBody>
            <CardFooter>
              <Button type="submit" variant="primary">
                Send invite
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div role="status" aria-live="polite">
          {latest && (
            <Text tone="muted">
              Invite sent to {latest.email}.
            </Text>
          )}
        </div>

        {sent.length > 0 && (
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Invited
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack as="ul" gap="md" className="invite-list">
                {sent.map((invite) => (
                  <li key={invite.id}>
                    <Stack gap="sm">
                      <Text>{invite.email}</Text>
                      <Text tone="muted">
                        Welcome email: {yesNo(invite.sendWelcomeEmail)} · Can invite others:{" "}
                        {yesNo(invite.canInviteOthers)}
                      </Text>
                    </Stack>
                  </li>
                ))}
              </Stack>
            </CardBody>
          </Card>
        )}
      </Stack>
    </main>
  );
}
