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
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
  TextField,
} from "@jwrighty/cedar-react";

export type Invite = {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInvite: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(value: string): string | undefined {
  if (value.length === 0) {
    return "Enter an email address.";
  }
  if (!EMAIL_PATTERN.test(value)) {
    return "Enter a valid email address, such as name@example.com.";
  }
  return undefined;
}

export default function InviteTeammate() {
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [canInvite, setCanInvite] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [nextId, setNextId] = useState(1);

  function handleEmailChange(value: string) {
    setEmail(value);
    // Once the admin has seen an error, keep the message current as they edit.
    if (emailError !== undefined) {
      setEmailError(validateEmail(value.trim()));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    const error = validateEmail(trimmed);
    setEmailError(error);
    if (error !== undefined) {
      return;
    }

    setInvites((previous) => [
      { id: nextId, email: trimmed, sendWelcomeEmail, canInvite },
      ...previous,
    ]);
    setNextId((previous) => previous + 1);

    // Clear the form ready for the next person.
    setEmail("");
    setSendWelcomeEmail(true);
    setCanInvite(false);
    setEmailError(undefined);
  }

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={1}>Invite a teammate</Heading>
        <Text tone="muted">
          Invite one person at a time. Nothing is sent until you press Send
          invite.
        </Text>
      </Stack>

      <Card>
        <CardHeader>
          <Heading level={2} size="sm">
            New invite
          </Heading>
        </CardHeader>
        <CardBody>
          <Stack as="form" gap="lg" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Email address"
              type="email"
              name="email"
              placeholder="name@example.com"
              isRequired
              value={email}
              onChange={handleEmailChange}
              isInvalid={emailError !== undefined}
              errorMessage={emailError}
            />
            <Checkbox isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
              Send a welcome email
            </Checkbox>
            <Checkbox isSelected={canInvite} onChange={setCanInvite}>
              Allow them to invite other people
            </Checkbox>
            <Inline>
              <Button type="submit" variant="primary">
                Send invite
              </Button>
            </Inline>
          </Stack>
        </CardBody>
      </Card>

      {invites.length > 0 && (
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Invited this session
            </Heading>
          </CardHeader>
          <CardBody>
            <Table>
              <thead>
                <TableRow>
                  <TableHeaderCell>Email</TableHeaderCell>
                  <TableHeaderCell>Welcome email</TableHeaderCell>
                  <TableHeaderCell>Can invite others</TableHeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {invites.map((invite) => (
                  <TableRow key={invite.id}>
                    <TableCell>{invite.email}</TableCell>
                    <TableCell>
                      {invite.sendWelcomeEmail ? "Yes" : "No"}
                    </TableCell>
                    <TableCell>{invite.canInvite ? "Yes" : "No"}</TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
