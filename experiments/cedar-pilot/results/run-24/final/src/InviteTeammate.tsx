import { useRef, useState, type FormEvent } from "react";
import {
  Box,
  Button,
  Card,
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

const emptyForm: Invite = {
  email: "",
  sendWelcomeEmail: true,
  canInvite: false,
};

export default function InviteTeammate() {
  const [form, setForm] = useState<Invite>(emptyForm);
  const [lastInvite, setLastInvite] = useState<Invite | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function update(changes: Partial<Invite>) {
    setForm((current) => ({ ...current, ...changes }));
  }

  // Runs only once the browser's required and email-format checks have passed.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // No backend yet: the invitation is only kept in memory.
    setLastInvite(form);
    setForm(emptyForm);
    emailRef.current?.focus();
  }

  return (
    <Box as="main" padding="lg" className="invite">
      <Stack gap="lg">
        <Heading level={1}>Invite a teammate</Heading>

        <Card padding="xl">
          <Stack as="form" gap="lg" onSubmit={handleSubmit}>
            <TextField
              ref={emailRef}
              label="Email address"
              name="email"
              type="email"
              autoComplete="off"
              isRequired
              value={form.email}
              onChange={(email) => update({ email })}
            />
            <Checkbox
              isSelected={form.sendWelcomeEmail}
              onChange={(sendWelcomeEmail) => update({ sendWelcomeEmail })}
            >
              Send them a welcome email
            </Checkbox>
            <Checkbox
              isSelected={form.canInvite}
              onChange={(canInvite) => update({ canInvite })}
            >
              They can invite other people
            </Checkbox>
            <Button type="submit">Send invite</Button>
          </Stack>
        </Card>

        {/* Always mounted so that screen readers announce new content. */}
        <div role="status">
          {lastInvite && (
            <Card padding="xl">
              <Stack gap="md">
                <Heading level={2} size="md">
                  Invite sent
                </Heading>
                <Text className="invite__email">{lastInvite.email}</Text>
                <Stack as="ul" gap="sm" className="invite__choices">
                  <li>
                    <Text as="span">
                      Welcome email:{" "}
                      {lastInvite.sendWelcomeEmail ? "Yes" : "No"}
                    </Text>
                  </li>
                  <li>
                    <Text as="span">
                      Can invite other people:{" "}
                      {lastInvite.canInvite ? "Yes" : "No"}
                    </Text>
                  </li>
                </Stack>
              </Stack>
            </Card>
          )}
        </div>
      </Stack>
    </Box>
  );
}
