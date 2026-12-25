import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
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
  normalizeProfile,
  validateProfile,
  type DigestFrequency,
  type Profile,
  type ProfileErrors,
} from "./profile";

const SAVED_TOAST_ID = "profile-saved";

const INITIAL_PROFILE: Profile = {
  displayName: "Priya Raman",
  email: "priya@example.com",
  digest: "weekly",
  isEmailVisible: true,
};

export default function ProfileSettings() {
  const toast = useToast();
  // There is no backend yet, so the saved profile lives in memory.
  const [savedProfile, setSavedProfile] = useState(INITIAL_PROFILE);
  const [draft, setDraft] = useState(INITIAL_PROFILE);
  const [errors, setErrors] = useState<ProfileErrors>({});

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    toast.dismiss(SAVED_TOAST_ID);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const profile = normalizeProfile(draft);
    const nextErrors = validateProfile(profile);
    const invalidField = (["displayName", "email"] as const).find(
      (field) => nextErrors[field],
    );

    if (invalidField) {
      toast.dismiss(SAVED_TOAST_ID);
      // Render the messages before moving focus, so they are announced with it.
      flushSync(() => setErrors(nextErrors));
      (form.elements.namedItem(invalidField) as HTMLInputElement).focus();
      return;
    }

    setErrors({});
    setSavedProfile(profile);
    setDraft(profile);
    toast.success({ id: SAVED_TOAST_ID, title: "Profile settings saved" });
  }

  function handleDiscard() {
    setDraft(savedProfile);
    setErrors({});
    toast.dismiss(SAVED_TOAST_ID);
  }

  return (
    <Stack as="main" gap="lg" className="settings">
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Profile settings
        </Heading>
        <Text tone="muted">
          Update your details and choose what you share. Changes apply when you
          save.
        </Text>
      </Stack>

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
                label="Display name"
                name="displayName"
                autoComplete="name"
                description={`Up to ${DISPLAY_NAME_MAX_LENGTH} characters.`}
                isRequired
                validationBehavior="aria"
                value={draft.displayName}
                onChange={(value) => update("displayName", value)}
                isInvalid={Boolean(errors.displayName)}
                errorMessage={errors.displayName}
              />
              <TextField
                label="Contact email"
                name="email"
                type="email"
                autoComplete="email"
                isRequired
                validationBehavior="aria"
                value={draft.email}
                onChange={(value) => update("email", value)}
                isInvalid={Boolean(errors.email)}
                errorMessage={errors.email}
              />
              <Checkbox
                isSelected={draft.isEmailVisible}
                onChange={(value) => update("isEmailVisible", value)}
              >
                Let teammates see my email address
              </Checkbox>
              <RadioGroup
                label="Activity digest"
                description="How often we send you a summary of activity."
                value={draft.digest}
                onChange={(value) => update("digest", value as DigestFrequency)}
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
