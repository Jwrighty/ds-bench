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
  // There is no backend, so sent invites live only as long as the page does.
  const [sent, setSent] = useState<Invite[]>([]);
  const emailRef = useRef<HTMLInputElement>(null);
  const lastInvite = sent[sent.length - 1];

  function update(change: Partial<Invite>) {
    setDraft((current) => ({ ...current, ...change }));
  }

  // The browser only fires submit once the email field passes validation.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent((current) => [...current, draft]);
    setDraft(emptyInvite);
    emailRef.current?.focus();
  }

  return (
    <Stack as="main" gap="lg" className="invite-page">
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Invite a teammate
        </Heading>
        <Text tone="muted">Add one person at a time.</Text>
      </Stack>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardBody>
            <Stack gap="lg">
              <TextField
                ref={emailRef}
                label="Email address"
                type="email"
                name="email"
                autoComplete="off"
                isRequired
                value={draft.email}
                onChange={(email) => update({ email })}
                errorMessage={({ validationDetails }) =>
                  validationDetails.valueMissing
                    ? "Enter an email address."
                    : "Enter a valid email address, like name@example.com."
                }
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
            <Button type="submit" variant="primary">
              Send invite
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Always mounted so screen readers announce each new confirmation. */}
      <div role="status">
        {lastInvite && (
          <Card key={sent.length}>
            <CardHeader>
              <Heading level={2} size="sm">
                Invite sent
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="sm">
                <Text className="invite-email" weight="semibold">
                  {lastInvite.email}
                </Text>
                <Text>
                  Welcome email: {lastInvite.sendWelcomeEmail ? "Yes" : "No"}
                </Text>
                <Text>
                  Can invite other people: {lastInvite.canInvite ? "Yes" : "No"}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        )}
      </div>
    </Stack>
  );
}
