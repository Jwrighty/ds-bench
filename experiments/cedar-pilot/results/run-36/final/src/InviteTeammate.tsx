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

type Invite = {
  email: string;
  sendWelcomeEmail: boolean;
  canInviteOthers: boolean;
};

const emptyInvite: Invite = {
  email: "",
  sendWelcomeEmail: true,
  canInviteOthers: false,
};

export function InviteTeammate() {
  const [draft, setDraft] = useState(emptyInvite);
  const [sent, setSent] = useState<Invite | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function update(changes: Partial<Invite>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  // The browser only fires submit once the email field passes validation.
  function sendInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(draft);
    setDraft(emptyInvite);
    emailRef.current?.focus();
  }

  return (
    <Stack as="main" gap="lg" className="invite">
      <Stack gap="sm">
        <Heading level={1}>Invite a teammate</Heading>
        <Text tone="muted">Add one person at a time.</Text>
      </Stack>

      <Card>
        <form onSubmit={sendInvite}>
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
                isSelected={draft.canInviteOthers}
                onChange={(canInviteOthers) => update({ canInviteOthers })}
              >
                Allow them to invite other people
              </Checkbox>
            </Stack>
          </CardBody>
          <CardFooter>
            <Button type="submit">Send invite</Button>
          </CardFooter>
        </form>
      </Card>

      {/* Stays mounted so screen readers announce content added to it. */}
      <div role="status">
        {sent && (
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Invite sent
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="sm">
                <Text className="invite__email">Invited {sent.email}</Text>
                <Text>Welcome email: {sent.sendWelcomeEmail ? "Yes" : "No"}</Text>
                <Text>Can invite others: {sent.canInviteOthers ? "Yes" : "No"}</Text>
              </Stack>
            </CardBody>
          </Card>
        )}
      </div>
    </Stack>
  );
}
