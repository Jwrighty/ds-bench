import { type FormEvent, useRef, useState } from "react";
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
  canInvite: boolean;
};

const emptyInvite: Invite = {
  email: "",
  sendWelcomeEmail: true,
  canInvite: false,
};

export function InviteTeammate() {
  const [draft, setDraft] = useState<Invite>(emptyInvite);
  const [sent, setSent] = useState<Invite | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function update(changes: Partial<Invite>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  // The browser only fires submit once the required email field is valid.
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // No backend yet: the invite only lives in this component's state.
    setSent(draft);
    setDraft(emptyInvite);
    emailRef.current?.focus();
  }

  return (
    <Stack as="main" gap="lg" className="invite">
      <Stack gap="sm">
        <Heading level={1}>Invite a teammate</Heading>
        <Text tone="muted">
          Add one person at a time. Nothing is sent until you press “Send
          invite”.
        </Text>
      </Stack>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Invite details
            </Heading>
          </CardHeader>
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
        {sent && (
          <Card padding="lg">
            <Stack gap="md">
              <Heading level={2} size="sm">
                Invite sent
              </Heading>
              <Text className="invite__email">
                Invited <strong>{sent.email}</strong>
              </Text>
              <Stack as="ul" gap="sm" className="invite__choices">
                <li>
                  <Text as="span">
                    Welcome email: {sent.sendWelcomeEmail ? "Yes" : "No"}
                  </Text>
                </li>
                <li>
                  <Text as="span">
                    Can invite other people: {sent.canInvite ? "Yes" : "No"}
                  </Text>
                </li>
              </Stack>
            </Stack>
          </Card>
        )}
      </div>
    </Stack>
  );
}
