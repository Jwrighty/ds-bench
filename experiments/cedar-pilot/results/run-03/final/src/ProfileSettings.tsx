import { type FormEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Heading,
  Inline,
  Radio,
  RadioGroup,
  Stack,
  Text,
  TextField,
  useToast,
} from "@jwrighty/cedar-react";
import {
  DISPLAY_NAME_MAX_LENGTH,
  type DigestFrequency,
  type Profile,
  normalizeProfile,
  validateProfile,
} from "./profile";

const INITIAL_PROFILE: Profile = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  isEmailVisible: true,
};

export function ProfileSettings() {
  const toast = useToast();
  const [saved, setSaved] = useState(INITIAL_PROFILE);
  const [draft, setDraft] = useState(INITIAL_PROFILE);
  // Errors stay hidden until a save fails, then update as the user fixes them.
  const [hasFailedSave, setHasFailedSave] = useState(false);
  const displayNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const errors = hasFailedSave ? validateProfile(draft) : {};

  function update(changes: Partial<Profile>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast.clear();

    const nextErrors = validateProfile(draft);
    if (nextErrors.displayName || nextErrors.email) {
      // Render the messages before moving focus so they are announced with the field.
      flushSync(() => setHasFailedSave(true));
      (nextErrors.displayName ? displayNameRef : emailRef).current?.focus();
      return;
    }

    const nextProfile = normalizeProfile(draft);
    setSaved(nextProfile);
    setDraft(nextProfile);
    setHasFailedSave(false);
    toast.success({ title: "Profile saved" });
  }

  function handleDiscard() {
    toast.clear();
    setDraft(saved);
    setHasFailedSave(false);
  }

  return (
    <Stack as="main" gap="lg" className="settings">
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Profile settings
        </Heading>
        <Text tone="muted">
          Update your details. Nothing changes until you save.
        </Text>
      </Stack>

      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="lg">
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Your details
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="lg">
                <TextField
                  ref={displayNameRef}
                  label="Display name"
                  name="displayName"
                  autoComplete="name"
                  description={`Up to ${DISPLAY_NAME_MAX_LENGTH} characters.`}
                  isRequired
                  validationBehavior="aria"
                  value={draft.displayName}
                  onChange={(displayName) => update({ displayName })}
                  isInvalid={Boolean(errors.displayName)}
                  errorMessage={errors.displayName}
                />
                <TextField
                  ref={emailRef}
                  label="Contact email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  isRequired
                  validationBehavior="aria"
                  value={draft.email}
                  onChange={(email) => update({ email })}
                  isInvalid={Boolean(errors.email)}
                  errorMessage={errors.email}
                />
                <Checkbox
                  isSelected={draft.isEmailVisible}
                  onChange={(isEmailVisible) => update({ isEmailVisible })}
                >
                  Show my email address to teammates
                </Checkbox>
              </Stack>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Notifications
              </Heading>
            </CardHeader>
            <CardBody>
              <RadioGroup
                label="Activity digest"
                name="digest"
                value={draft.digest}
                onChange={(digest) =>
                  update({ digest: digest as DigestFrequency })
                }
              >
                <Radio value="daily">Daily</Radio>
                <Radio value="weekly">Weekly</Radio>
                <Radio value="never">Never</Radio>
              </RadioGroup>
            </CardBody>
          </Card>

          <Inline gap="sm">
            <Button type="submit" variant="primary">
              Save changes
            </Button>
            <Button variant="secondary" onPress={handleDiscard}>
              Discard changes
            </Button>
          </Inline>
        </Stack>
      </form>
    </Stack>
  );
}
