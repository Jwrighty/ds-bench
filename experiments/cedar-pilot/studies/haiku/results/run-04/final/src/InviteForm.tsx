import { useState, type FormEvent } from "react";
import { Button, Card, CardBody, CardFooter, CardHeader, Checkbox, Heading, Stack, TextField } from "@jwrighty/cedar-react";
import { validateEmail, type InviteDraft } from "./invite";

type InviteFormProps = {
  onSend: (draft: InviteDraft) => void;
};

const DEFAULT_WELCOME_EMAIL = true;
const DEFAULT_CAN_INVITE = false;

export function InviteForm({ onSend }: InviteFormProps) {
  const [email, setEmail] = useState("");
  const [welcomeEmail, setWelcomeEmail] = useState(DEFAULT_WELCOME_EMAIL);
  const [canInvite, setCanInvite] = useState(DEFAULT_CAN_INVITE);
  const [emailError, setEmailError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const error = validateEmail(email);
    setEmailError(error);
    if (error) {
      return;
    }

    onSend({ email: email.trim(), welcomeEmail, canInvite });

    // Clear the form for the next person.
    setEmail("");
    setWelcomeEmail(DEFAULT_WELCOME_EMAIL);
    setCanInvite(DEFAULT_CAN_INVITE);
    setEmailError(null);
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate>
        <CardHeader>
          <Heading level={2} size="lg">
            Invite a teammate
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
                if (emailError) {
                  setEmailError(validateEmail(value));
                }
              }}
              isRequired
              validationBehavior="aria"
              isInvalid={emailError !== null}
              errorMessage={emailError ?? undefined}
            />
            <Checkbox isSelected={welcomeEmail} onChange={setWelcomeEmail}>
              Send a welcome email
            </Checkbox>
            <Checkbox isSelected={canInvite} onChange={setCanInvite}>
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
  );
}
