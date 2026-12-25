import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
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
  // No backend: sent invites live in memory for the life of the page.
  const [sent, setSent] = useState<Invite[]>([]);
  const emailRef = useRef<HTMLInputElement>(null);
  const latest = sent.at(-1);

  function update(change: Partial<Invite>) {
    setDraft((current) => ({ ...current, ...change }));
  }

  // Only runs once the browser has accepted the required email address.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent((current) => [...current, draft]);
    setDraft(emptyInvite);
    emailRef.current?.focus();
  }

  return (
    <Stack as="main" gap="lg" className="invite">
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Invite a teammate
        </Heading>
        <Text tone="muted">Add one person at a time by email.</Text>
      </Stack>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardBody>
            <Stack gap="lg">
              <TextField
                ref={emailRef}
                label="Email address"
                name="email"
                type="email"
                autoComplete="off"
                isRequired
                value={draft.email}
                onChange={(email) => update({ email })}
              />
              <Checkbox
                isSelected={draft.sendWelcomeEmail}
                onChange={(sendWelcomeEmail) => update({ sendWelcomeEmail })}
              >
                Send a welcome email
              </Checkbox>
              <Checkbox
                isSelected={draft.canInvite}
                onChange={(canInvite) => update({ canInvite })}
              >
                Can invite other people
              </Checkbox>
            </Stack>
          </CardBody>
          <CardFooter>
            <Button type="submit">Send invite</Button>
          </CardFooter>
        </form>
      </Card>

      {/* Always mounted so screen readers announce each new confirmation. */}
      <div role="status">
        {latest && (
          <Card>
            <CardBody>
              <Stack gap="sm">
                <Heading level={2} size="sm">
                  Invite sent
                </Heading>
                <Text className="invite__email">{latest.email}</Text>
                <Text tone="muted">
                  Welcome email: {latest.sendWelcomeEmail ? "Yes" : "No"}
                </Text>
                <Text tone="muted">
                  Can invite other people: {latest.canInvite ? "Yes" : "No"}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        )}
      </div>
    </Stack>
  );
}
