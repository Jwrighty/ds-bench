import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import { createInvite, validateEmail, type Invite } from "./invites";

const DEFAULT_SEND_WELCOME = true;
const DEFAULT_CAN_INVITE = false;

export default function InviteTeammate() {
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(DEFAULT_SEND_WELCOME);
  const [canInviteOthers, setCanInviteOthers] = useState(DEFAULT_CAN_INVITE);
  const [showErrors, setShowErrors] = useState(false);
  const [invites, setInvites] = useState<Invite[]>([]);

  const emailError = validateEmail(email);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowErrors(true);
    if (emailError) return;

    // "Sending" is in-memory only: record the invite, then reset the form.
    const invite = createInvite(email, { sendWelcomeEmail, canInviteOthers });
    setInvites((previous) => [invite, ...previous]);
    setEmail("");
    setSendWelcomeEmail(DEFAULT_SEND_WELCOME);
    setCanInviteOthers(DEFAULT_CAN_INVITE);
    setShowErrors(false);
  }

  return (
    <Stack gap="lg">
      <Card padding="lg">
        <CardHeader>
          <Heading level={1} size="lg">
            Invite a teammate
          </Heading>
          <Text tone="muted">
            Invite one person at a time. Nothing is sent until you press Send invite.
          </Text>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} noValidate>
            <Stack gap="md">
              <TextField
                label="Email address"
                type="email"
                name="email"
                autoComplete="off"
                isRequired
                validationBehavior="aria"
                value={email}
                onChange={setEmail}
                placeholder="name@company.com"
                isInvalid={showErrors && emailError !== undefined}
                errorMessage={emailError}
              />
              <Checkbox isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
                Send a welcome email
              </Checkbox>
              <Checkbox isSelected={canInviteOthers} onChange={setCanInviteOthers}>
                Allow them to invite other people
              </Checkbox>
              <div>
                <Button type="submit" variant="primary">
                  Send invite
                </Button>
              </div>
            </Stack>
          </form>
        </CardBody>
      </Card>

      {invites.length > 0 && (
        <Card padding="lg">
          <CardHeader>
            <Heading level={2} size="md">
              Invites sent
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack as="ul" gap="sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {invites.map((invite) => (
                <li key={invite.id}>
                  <Text weight="semibold">{invite.email}</Text>
                  <Text size="sm" tone="muted">
                    Welcome email: {invite.sendWelcomeEmail ? "yes" : "no"} · Can invite others:{" "}
                    {invite.canInviteOthers ? "yes" : "no"}
                  </Text>
                </li>
              ))}
            </Stack>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
