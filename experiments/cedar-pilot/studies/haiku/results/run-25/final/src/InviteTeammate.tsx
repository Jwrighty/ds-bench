import { useState, type FormEvent } from "react";
import { Button, Heading, Switch, Text, TextField } from "@jwrighty/cedar-react";

export interface SentInvite {
  id: number;
  email: string;
  sendWelcomeEmail: boolean;
  canInvite: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_SEND_WELCOME = true;
const DEFAULT_CAN_INVITE = false;

function validateEmail(value: string): string | null {
  if (value.trim() === "") return "Enter an email address.";
  if (!EMAIL_PATTERN.test(value.trim())) return "Enter a valid email address, such as name@example.com.";
  return null;
}

export default function InviteTeammate() {
  const [email, setEmail] = useState("");
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(DEFAULT_SEND_WELCOME);
  const [canInvite, setCanInvite] = useState(DEFAULT_CAN_INVITE);
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState<SentInvite[]>([]);

  const emailError = submitted ? validateEmail(email) : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const error = validateEmail(email);
    if (error) return;

    // Nothing is sent anywhere until this point; the invite is recorded in memory only.
    setSent((prev) => [
      { id: prev.length + 1, email: email.trim(), sendWelcomeEmail, canInvite },
      ...prev,
    ]);

    // Clear the form ready for the next person.
    setEmail("");
    setSendWelcomeEmail(DEFAULT_SEND_WELCOME);
    setCanInvite(DEFAULT_CAN_INVITE);
    setSubmitted(false);
  }

  const last = sent[0];

  return (
    <main style={{ maxWidth: 560, margin: "2rem auto", padding: "0 1rem" }}>
      <Heading level={1}>Invite a teammate</Heading>
      <Text>Invite one person at a time. Nothing is sent until you press “Send invite”.</Text>

      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "1.25rem", marginTop: "1.5rem" }}>
        <TextField
          label="Email address"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={setEmail}
          isRequired
          isInvalid={emailError !== null}
          errorMessage={emailError ?? undefined}
          autoComplete="off"
        />

        <Switch isSelected={sendWelcomeEmail} onChange={setSendWelcomeEmail}>
          Send a welcome email
        </Switch>

        <Switch isSelected={canInvite} onChange={setCanInvite}>
          Can invite other people
        </Switch>

        <div>
          <Button type="submit" variant="primary">
            Send invite
          </Button>
        </div>
      </form>

      {last && (
        <section aria-live="polite" style={{ marginTop: "2rem" }}>
          <Heading level={2}>Invite sent</Heading>
          <Text>
            Invited <strong>{last.email}</strong>. Welcome email: {last.sendWelcomeEmail ? "yes" : "no"}. Can invite
            others: {last.canInvite ? "yes" : "no"}.
          </Text>

          {sent.length > 1 && (
            <>
              <Heading level={3}>Sent this session</Heading>
              <ul>
                {sent.map((invite) => (
                  <li key={invite.id}>
                    {invite.email} — welcome email {invite.sendWelcomeEmail ? "yes" : "no"}, can invite others{" "}
                    {invite.canInvite ? "yes" : "no"}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </main>
  );
}
