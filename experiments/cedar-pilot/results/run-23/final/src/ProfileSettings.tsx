import { type FormEvent, useRef, useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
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

interface ProfileSettingsProps {
  profile: Profile;
  onSave: (profile: Profile) => void;
}

export function ProfileSettings({ profile, onSave }: ProfileSettingsProps) {
  const [draft, setDraft] = useState(profile);
  // Errors appear after a failed save, then update as the person fixes them.
  const [showErrors, setShowErrors] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const errors = showErrors ? validateProfile(normalizeProfile(draft)) : {};

  function update(changes: Partial<Profile>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // An earlier "saved" message must not sit beside a new attempt.
    toast.clear();

    const next = normalizeProfile(draft);
    const nextErrors = validateProfile(next);

    if (nextErrors.displayName || nextErrors.email) {
      setShowErrors(true);
      (nextErrors.displayName ? nameRef : emailRef).current?.focus();
      return;
    }

    setShowErrors(false);
    setDraft(next);
    onSave(next);
    toast.success({ title: "Profile saved" });
  }

  function handleDiscard() {
    toast.clear();
    setShowErrors(false);
    setDraft(profile);
  }

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Profile settings
        </Heading>
        <Text tone="muted">
          Update your details and notification preferences. Changes apply when
          you save.
        </Text>
      </Stack>

      {/* noValidate: our messages replace the browser's validation popups. */}
      <form noValidate onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              Your profile
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack gap="lg">
              <TextField
                ref={nameRef}
                label="Display name"
                description={`Required. ${DISPLAY_NAME_MAX_LENGTH} characters at most.`}
                autoComplete="name"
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
                description="Required."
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
              <RadioGroup
                label="Activity digest"
                value={draft.digest}
                onChange={(digest) =>
                  update({ digest: digest as DigestFrequency })
                }
              >
                <Radio value="daily">Daily</Radio>
                <Radio value="weekly">Weekly</Radio>
                <Radio value="never">Never</Radio>
              </RadioGroup>
            </Stack>
          </CardBody>
          <CardFooter>
            <Inline gap="sm">
              <Button type="submit" variant="primary">
                Save changes
              </Button>
              <Button variant="secondary" onPress={handleDiscard}>
                Discard changes
              </Button>
            </Inline>
          </CardFooter>
        </Card>
      </form>
    </Stack>
  );
}
