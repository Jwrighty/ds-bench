import { useState } from "react";
import { Card, CardBody, CardHeader, Heading, Stack, Text } from "@jwrighty/cedar-react";
import { InviteForm } from "./InviteForm";
import type { Invite, InviteDraft } from "./invite";

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

export default function App() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [nextId, setNextId] = useState(1);

  function handleSend(draft: InviteDraft) {
    setInvites((current) => [
      { ...draft, id: nextId, sentAt: new Date() },
      ...current,
    ]);
    setNextId((id) => id + 1);
  }

  const latest = invites[0];

  return (
    <Stack gap="lg">
      <InviteForm onSend={handleSend} />

      <div aria-live="polite">
        {latest ? (
          <Card>
            <CardHeader>
              <Heading level={2} size="md">
                Invite sent
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="sm">
                <Text>{latest.email} has been invited.</Text>
                <Text tone="muted" size="sm">
                  Welcome email: {yesNo(latest.welcomeEmail)} · Can invite others:{" "}
                  {yesNo(latest.canInvite)}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        ) : null}
      </div>

      {invites.length > 0 ? (
        <Card>
          <CardHeader>
            <Heading level={2} size="md">
              Invited this session
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack as="ul" gap="sm">
              {invites.map((invite) => (
                <li key={invite.id}>
                  <Text>{invite.email}</Text>{" "}
                  <Text tone="muted" size="sm">
                    (welcome email: {yesNo(invite.welcomeEmail)}, can invite others:{" "}
                    {yesNo(invite.canInvite)})
                  </Text>
                </li>
              ))}
            </Stack>
          </CardBody>
        </Card>
      ) : null}
    </Stack>
  );
}
