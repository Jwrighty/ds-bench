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
  // There is no backend: sent invites live in memory, newest last.
  const [sent, setSent] = useState<Invite[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const lastSent = sent.at(-1);

  const update = (changes: Partial<Invite>) =>
    setDraft((current) => ({ ...current, ...changes }));

  // The form's native validation blocks submission while the email is
  // missing or malformed, so this only runs for a valid draft.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent((current) => [...current, draft]);
    setDraft(emptyInvite);
    formRef.current?.querySelector<HTMLInputElement>('[name="email"]')?.focus();
  };

  return (
    <Stack as="main" gap="lg" className="invite">
      <Stack gap="sm">
        <Heading level={1}>Invite a teammate</Heading>
        <Text tone="muted">Add one person at a time.</Text>
      </Stack>

      <div role="status">
        {lastSent && (
          <Card padding="lg" className="invite-confirmation">
            <Stack gap="md">
              <Heading level={2} size="sm">
                Invite sent to {lastSent.email}
              </Heading>
              <Stack as="ul" gap="sm" className="invite-summary">
                <li>
                  <Text as="span">
                    Welcome email: {lastSent.sendWelcomeEmail ? "Yes" : "No"}
                  </Text>
                </li>
                <li>
                  <Text as="span">
                    Can invite other people: {lastSent.canInvite ? "Yes" : "No"}
                  </Text>
                </li>
              </Stack>
            </Stack>
          </Card>
        )}
      </div>

      <form ref={formRef} onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Invite details
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack gap="lg">
              <TextField
                label="Email address"
                name="email"
                type="email"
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
            <Button type="submit">Send invite</Button>
          </CardFooter>
        </Card>
      </form>
    </Stack>
  );
}
