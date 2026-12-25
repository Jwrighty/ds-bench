import { useRef, useState, type FormEvent } from "react";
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

interface Invite {
  email: string;
  sendWelcomeEmail: boolean;
  canInvite: boolean;
}

const emptyInvite: Invite = {
  email: "",
  sendWelcomeEmail: true,
  canInvite: false,
};

export default function InviteTeammate() {
  const [draft, setDraft] = useState<Invite>(emptyInvite);
  const [lastSent, setLastSent] = useState<Invite | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function update(changes: Partial<Invite>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  // Runs only once the browser has accepted the email field as valid.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // There is no backend: the confirmation below is the only record.
    setLastSent(draft);
    setDraft(emptyInvite);
    emailRef.current?.focus();
  }

  return (
    <Stack as="main" gap="lg" className="invite-page">
      <Stack gap="sm">
        <Heading level={1}>Invite a teammate</Heading>
        <Text tone="muted">Add one person at a time.</Text>
      </Stack>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardBody>
            <Stack gap="lg">
              <TextField
                ref={emailRef}
                label="Email address"
                description="Required."
                type="email"
                name="email"
                autoComplete="off"
                isRequired
                value={draft.email}
                onChange={(email) => update({ email })}
              />
              <Checkbox
                isSelected={draft.sendWelcomeEmail}
                onChange={(sendWelcomeEmail) => update({ sendWelcomeEmail })}
              >
                Send them a welcome email
              </Checkbox>
              <Checkbox
                isSelected={draft.canInvite}
                onChange={(canInvite) => update({ canInvite })}
              >
                Allow them to invite other people
              </Checkbox>
            </Stack>
          </CardBody>
          <CardFooter>
            <Button type="submit">Send invite</Button>
          </CardFooter>
        </Card>
      </form>

      {/* Always mounted so screen readers announce the confirmation. */}
      <div role="status">
        {lastSent && (
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Invite sent
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="sm">
                <Text className="invite-email" weight="medium">
                  {lastSent.email}
                </Text>
                <Text>
                  Welcome email: {lastSent.sendWelcomeEmail ? "Yes" : "No"}
                </Text>
                <Text>
                  Can invite other people: {lastSent.canInvite ? "Yes" : "No"}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        )}
      </div>
    </Stack>
  );
}
